import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import {
  SCHEMES_DATABASE,
  analyzeCitizenQuery,
  filterSchemes,
} from './src/data/schemes.ts';
import { getLocalizedScheme } from './src/i18n/schemeContent.ts';
import {
  GOV_LEVEL_LABELS,
  translateCategory,
} from './src/i18n/translations.ts';
import type { LanguageCode, SchemeRecord } from './src/types/scheme.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script, natural everyday Hindi)',
  te: 'Telugu (Telugu script, natural everyday Telugu)',
};

function retrieveRelevantSchemes(
  message: string,
  selectedSchemeId?: string
): SchemeRecord[] {
  const analysis = analyzeCitizenQuery(message);
  const queryMatches = filterSchemes(SCHEMES_DATABASE, { query: message });

  const picked = new Map<string, SchemeRecord>();
  if (selectedSchemeId) {
    const sel = SCHEMES_DATABASE.find((s) => s.id === selectedSchemeId);
    if (sel) picked.set(sel.id, sel);
  }
  for (const s of queryMatches) {
    picked.set(s.id, s);
  }
  if (analysis.matchedCategories.length > 0) {
    for (const s of SCHEMES_DATABASE) {
      if (
        analysis.matchedCategories.some(
          (cat) => s.category === cat || s.quickCategories.includes(cat)
        )
      ) {
        picked.set(s.id, s);
      }
    }
  }

  // If general question, return up to 6 key schemes across categories so AI knows what exists
  if (picked.size === 0) {
    return SCHEMES_DATABASE.slice(0, 6);
  }
  return Array.from(picked.values()).slice(0, 6);
}

function serializeSchemesForPrompt(schemes: SchemeRecord[]): string {
  return JSON.stringify(
    schemes.map((s) => ({
      id: s.id,
      officialName: s.officialName,
      state: s.state,
      governmentLevel: s.governmentLevel,
      department: s.department,
      category: s.category,
      academicYear: s.academicYear,
      shortDescription: s.shortDescription,
      targetBeneficiaries: s.targetBeneficiaries,
      benefits: s.benefits,
      eligibilityRules: s.eligibilityRules.map((r) => ({
        label: r.label,
        requirementText: r.requirementText,
        status: r.status,
        confirmationNote: r.confirmationNote,
      })),
      requiredDocuments: s.requiredDocuments.map((d) => ({
        label: d.label,
        whyRequired: d.whyRequired,
        status: d.status,
      })),
      applicationSteps: s.applicationSteps,
      officialApplicationUrl: s.officialApplicationUrl,
      verificationStatus: s.verificationStatus,
      lastVerifiedDate: s.lastVerifiedDate,
    })),
    null,
    2
  );
}

function getOfficialPortalLabel(officialName: string, language: LanguageCode): string {
  if (language === 'hi') return `${officialName} आधिकारिक पोर्टल`;
  if (language === 'te') return `${officialName} అధికారిక పోర్టల్`;
  return `${officialName} Official Portal`;
}

function buildFallbackAssistantResponse(
  message: string,
  language: LanguageCode,
  selectedSchemeId: string | undefined,
  reasonKey: 'not_configured' | 'unreachable'
) {
  const relevant = retrieveRelevantSchemes(message, selectedSchemeId);
  const analysis = analyzeCitizenQuery(message, language);
  const primaryRaw = relevant[0];

  const reason =
    reasonKey === 'not_configured'
      ? language === 'hi'
        ? 'लाइव Gemini AI सेवा कॉन्फ़िगर नहीं है। SchemeSaathi डेटाबेस से सत्यापित तथ्य दिखाए जा रहे हैं।'
        : language === 'te'
          ? 'లైవ్ Gemini AI సేవ కాన్ఫిగర్ చేయబడలేదు. SchemeSaathi డేటాబేస్ నుండి ధృవీకరించిన వివరాలు చూపబడుతున్నాయి.'
          : 'Live Gemini AI service is not configured. Showing retrieved facts from the SchemeSaathi database.'
      : language === 'hi'
        ? 'लाइव Gemini AI से संपर्क नहीं हो सका। SchemeSaathi डेटाबेस से सत्यापित तथ्य दिखाए जा रहे हैं।'
        : language === 'te'
          ? 'లైవ్ Gemini AIని సంప్రదించలేకపోయాము. SchemeSaathi డేటాబేస్ నుండి ధృవీకరించిన వివరాలు చూపబడుతున్నాయి.'
          : 'Live Gemini AI could not be reached. Showing retrieved facts from the SchemeSaathi database.';

  if (!primaryRaw) {
    return {
      reply:
        language === 'hi'
          ? 'हमारे सत्यापित डेटाबेस में अभी इस विषय से मेल खाने वाली योजना नहीं मिली।'
          : language === 'te'
            ? 'మా ధృవీకరించబడిన డేటాబేస్‌లో ప్రస్తుతం దీనికి సరిపోలే పథకం కనుగొనబడలేదు.'
            : 'No verified matching scheme was found in our current database for that request.',
      officialLinks: [],
      matchedSchemeIds: [],
      usedFallback: true,
      fallbackNotice: reason,
    };
  }

  const localizedRelevant = relevant.slice(0, 3).map((s) => getLocalizedScheme(s, language));
  const primary = localizedRelevant[0];

  const listedSchemes = localizedRelevant
    .map(
      (s) =>
        `• ${s.officialName} (${GOV_LEVEL_LABELS[language][s.governmentLevel]} · ${translateCategory(s.category, language)}) — ${s.officialApplicationUrl}`
    )
    .join('\n');

  let reply = '';
  if (language === 'hi') {
    reply =
      `सत्यापित SchemeSaathi डेटाबेस से संबंधित योजनाएँ:\n${listedSchemes}\n\n` +
      `मुख्य विवरण (${primary.officialName}):\n` +
      `• विवरण: ${primary.shortDescription}\n` +
      `• आवश्यक दस्तावेज़ उदाहरण: ${primary.requiredDocuments
        .slice(0, 3)
        .map((d) => d.label)
        .join(', ')}\n` +
      `• सत्यापन नोट: ${primary.verificationStatus}\n` +
      (analysis.followUpQuestions[0]
        ? `\nआगे पूछने योग्य प्रश्न: ${analysis.followUpQuestions[0]}`
        : '');
  } else if (language === 'te') {
    reply =
      `ధృవీకరించబడిన SchemeSaathi డేటాబేస్ నుండి సంబంధిత పథకాలు:\n${listedSchemes}\n\n` +
      `ప్రధాన వివరాలు (${primary.officialName}):\n` +
      `• వివరణ: ${primary.shortDescription}\n` +
      `• ప్రధాన పత్రాలు: ${primary.requiredDocuments
        .slice(0, 3)
        .map((d) => d.label)
        .join(', ')}\n` +
      `• ధృవీకరణ గమనిక: ${primary.verificationStatus}\n` +
      (analysis.followUpQuestions[0]
        ? `\nతదుపరి ప్రశ్న: ${analysis.followUpQuestions[0]}`
        : '');
  } else {
    reply =
      `Verified matching schemes in SchemeSaathi:\n${listedSchemes}\n\n` +
      `Summary for ${primary.officialName}:\n` +
      `• What it covers: ${primary.shortDescription}\n` +
      `• Key documents to prepare: ${primary.requiredDocuments
        .slice(0, 4)
        .map((d) => d.label)
        .join(', ')}\n` +
      `• Verification note: ${primary.verificationStatus}\n` +
      (analysis.followUpQuestions[0]
        ? `\nHelpful follow-up: ${analysis.followUpQuestions[0]}`
        : '');
  }

  return {
    reply,
    officialLinks: localizedRelevant.map((s) => ({
      label: getOfficialPortalLabel(s.officialName, language),
      url: s.officialApplicationUrl,
    })),
    matchedSchemeIds: localizedRelevant.map((s) => s.id),
    usedFallback: true,
    fallbackNotice: reason,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
      schemesCount: SCHEMES_DATABASE.length,
    });
  });

  app.post('/api/assistant', async (req, res) => {
    const body = req.body ?? {};
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const language: LanguageCode =
      body.language === 'hi' || body.language === 'te' ? body.language : 'en';
    const selectedSchemeId =
      typeof body.selectedSchemeId === 'string' && body.selectedSchemeId !== 'auto'
        ? body.selectedSchemeId
        : undefined;
    const activeSearchQuery =
      typeof body.activeSearchQuery === 'string' ? body.activeSearchQuery.trim() : '';
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const citizenContext =
      body.citizenContext && typeof body.citizenContext === 'object'
        ? body.citizenContext
        : {};

    if (!message || message.length > 1200) {
      res.status(400).json({
        error:
          language === 'hi'
            ? 'कृपया 1,200 अक्षरों से कम का वैध प्रश्न लिखें।'
            : language === 'te'
              ? 'దయచేసి 1,200 అక్షరాలలోపు సరైన ప్రశ్నను నమోదు చేయండి.'
              : 'Please enter a valid question under 1,200 characters.',
      });
      return;
    }

    const sensitivePattern = /\b\d{4}\s?\d{4}\s?\d{4}\b|\b(otp|pin|password)\b/i;
    if (sensitivePattern.test(message)) {
      res.json({
        reply:
          language === 'hi'
            ? 'सुरक्षा चेतावनी: कृपया कभी भी आधार नंबर, OTP, पासवर्ड या बैंक पिन साझा न करें।'
            : language === 'te'
              ? 'భద్రతా సూచన: దయచేసి ఎప్పుడూ ఆధార్ నంబర్లు, OTPలు, పాస్‌వర్డ్‌లు లేదా బ్యాంక్ PINలను పంచుకోకండి.'
              : 'Safety reminder: Please never share Aadhaar numbers, OTPs, passwords, or bank PINs. SchemeSaathi never needs private credentials.',
        officialLinks: [],
        matchedSchemeIds: [],
        usedFallback: false,
      });
      return;
    }

    const retrievalText =
      activeSearchQuery && message.length < 45
        ? `${message} ${activeSearchQuery}`
        : message;
    const relevantSchemes = retrieveRelevantSchemes(retrievalText, selectedSchemeId);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json(
        buildFallbackAssistantResponse(
          message,
          language,
          selectedSchemeId,
          'not_configured'
        )
      );
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const retrievedContext = serializeSchemesForPrompt(relevantSchemes);
      const catalogIndex = SCHEMES_DATABASE.map(
        (s) => `${s.id}: ${s.officialName} (${s.category}, ${s.state})`
      ).join('\n');

      const systemInstruction = `You are SchemeSaathi AI Citizen Assistant for Telangana and India.
CRITICAL GROUNDING & SAFETY RULES:
1. Answer using ONLY the retrieved verified scheme records below. Do NOT invent scheme names, income limits, rupee amounts, deadlines, documents, or URLs.
2. You cover ALL 9 categories (Education, Housing, Healthcare, Agriculture, Employment, Women and Child Welfare, Pension and Senior Citizens, Disability Assistance, Financial Assistance). Never treat SchemeSaathi as education-only.
3. If no retrieved scheme matches a specific request, say so clearly rather than inventing one.
4. For any rule or ceiling marked "not_confirmed" or "Needs Confirmation", state clearly that it must be verified on the official portal.
5. Ask 1–2 concise relevant follow-up questions if user details (state, category, housing/occupation, income) are missing.
6. Never ask for Aadhaar numbers, OTPs, passwords, or bank PINs. Never claim automatic application submission or guaranteed government approval.
7. DO NOT repeatedly ask for state, age, occupation, income, education, or housing if already provided in the Citizen profile summary below.
8. Keep your reply concise using this structure: (1) Short answer, (2) Relevant schemes summary, (3) Key eligibility / unconfirmed-rule reminder, and (4) At most one relevant follow-up question ONLY if needed.
9. Respond in ${LANGUAGE_LABELS[language]} with clean short bullets. Keep official scheme names intact, translate all explanations, headings, bullet points, and officialLinks labels into ${LANGUAGE_LABELS[language]}, and do NOT mix unnecessary English words when Telugu or Hindi is selected.
10. Return matchedSchemeIds from the retrieved scheme IDs so the user can open their detail pages directly.

FULL SCHEME CATALOG INDEX:
${catalogIndex}

RETRIEVED VERIFIED SCHEME DETAILS:
${retrievedContext}`;

      const historyText = history
        .filter(
          (h: unknown) =>
            h &&
            typeof h === 'object' &&
            'role' in h &&
            'content' in h &&
            typeof (h as { content: unknown }).content === 'string'
        )
        .map(
          (h: { role: string; content: string }) =>
            `${h.role === 'user' ? 'Citizen' : 'Assistant'}: ${h.content.slice(0, 400)}`
        )
        .join('\n');

      const prompt = `Selected scheme context: ${selectedSchemeId ?? 'Auto-detect across all 9 categories'}
Active search context: ${activeSearchQuery || 'None'}
Saved citizen profile (already known — do not ask again): State=${String(citizenContext.state || 'Not provided')}, Age=${String(citizenContext.ageGroup || 'Not provided')}, Category=${String(citizenContext.beneficiaryGroup || 'Not provided')}, Income=${String(citizenContext.annualIncomeRange || 'Not provided')}, Occupation=${String(citizenContext.occupation || 'Not provided')}, Education=${String(citizenContext.educationLevel || 'Not provided')}, Housing=${String(citizenContext.housingStatus || 'Not provided')}

Recent conversation:
${historyText || 'None'}

Citizen question:
${message}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description:
                  'Concise, easy-to-understand response in the requested language grounded strictly in retrieved scheme records.',
              },
              matchedSchemeIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'IDs of the relevant verified schemes referenced in the answer.',
              },
              officialLinks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    url: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText) as {
        reply?: string;
        matchedSchemeIds?: string[];
        officialLinks?: { label: string; url: string }[];
      };

      const validIds = new Set(SCHEMES_DATABASE.map((s) => s.id));
      const validUrls = new Set(
        SCHEMES_DATABASE.flatMap((s) => [s.officialApplicationUrl, s.sourceUrl])
      );

      const safeIds = (parsed.matchedSchemeIds ?? []).filter((id) => validIds.has(id));
      const fallbackIds = safeIds.length > 0 ? safeIds : relevantSchemes.slice(0, 2).map((s) => s.id);

      const safeLinks = (parsed.officialLinks ?? []).filter(
        (link) => link && typeof link.url === 'string' && validUrls.has(link.url)
      );
      if (safeLinks.length === 0) {
        for (const id of fallbackIds) {
          const s = SCHEMES_DATABASE.find((item) => item.id === id);
          if (s) {
            safeLinks.push({
              label: getOfficialPortalLabel(s.officialName, language),
              url: s.officialApplicationUrl,
            });
          }
        }
      }

      res.json({
        reply:
          parsed.reply ||
          (language === 'hi'
            ? 'कृपया आधिकारिक सरकारी पोर्टल पर पूरा विवरण जांचें।'
            : language === 'te'
              ? 'దయచేసి అధికారిక ప్రభుత్వ పోర్టల్‌లో పూర్తి వివరాలను నిర్ధారించుకోండి.'
              : 'Please verify full details directly on the official government portal.'),
        matchedSchemeIds: fallbackIds,
        officialLinks: safeLinks,
        usedFallback: false,
      });
    } catch (error) {
      console.error('Gemini assistant error:', error);
      res.json(
        buildFallbackAssistantResponse(
          message,
          language,
          selectedSchemeId,
          'unreachable'
        )
      );
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SchemeSaathi server listening on http://localhost:${PORT}`);
  });
}

startServer();

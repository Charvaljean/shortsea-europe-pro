
import { GoogleGenAI, Type } from "@google/genai";
import { CargoRequest, QuoteResult, MarketReport } from "../types";

const PRO_MODEL = "gemini-3-pro-preview"; 
const FLASH_MODEL = "gemini-3-flash-preview";

const getAiClient = (): GoogleGenAI => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// --- STRIKT MARITIEM ROUTE-PROTOCOL (REVISIE 2025.6 - SMOOTH CURVE LOGIC) ---
const MARITIME_ROUTING_ENGINE_SPEC = `
  ROLE: Lead Maritime Navigator & Strategic Routing Expert. Landmassa's zijn fysieke barrières.
  
  NULTOLERANTIE LAND-CROSSING & HOEKIGHEID:
  - Trek NOOIT een lijn over land of eilanden. Hanteer een buffer van minimaal 15nm tot elke kust.
  - Voorkom 'hoekige knippen': Gebruik curve-interpolatie door de puntdichtheid te verhogen naar 1 waypoint per 10nm (nautical miles).
  - Genereer minimaal 5 extra sub-waypoints tussen elk groot ankerpunt om de natuurlijke bocht van de kustlijn vloeiend te volgen.

  RIGA-FIX (VEILIGE TOEGANG):
  1. Verplicht Omvaarpunt: ALTIJD via Kaap Kolka [57.75, 22.60] varen. Trek NOOIT een rechte lijn die het Letse schiereiland snijdt.
  2. Sequence: [58.20, 21.50] (Open Zee) -> [57.75, 22.60] (Kaap Kolka) -> [56.97, 24.00] (Riga).

  ITALIË & MIDDELLANDSE ZEE (VLOEIEND OMVAREN):
  - Eiland-Barrières: Corsica, Sardinië en Sicilië zijn strikte No-Go zones. Blijf minimaal 20nm uit de kust.
  - De 'Laars' rondslingeren: Gebruik een serie punten rond Zuid-Italië (bijv. [37.50, 15.50], [38.50, 17.50]) om een soepele bocht te maken zonder hoekige afwijkingen.
  - Spaanse Bocht: Gebruik Cabo de Gata [36.65, -2.20] en Cabo de la Nao [38.75, 0.25] met extra tussenpunten om de kustlijn soepel te volgen.

  MANDATORY 'SEA-GATE' CHAIN (UNBROKEN DASHED LINE):
  Voor routes tussen Med en Noord-Europa MOETEN deze punten vloeiend verbonden worden voor BEIDE lijnen:
  1. START: [Exact hetzelfde coördinaat voor hoofd- en stippellijn]
  2. GIBRALTAR: [35.95, -5.35] (Centraal in de straat blijven)
  3. ST. VINCENT: [37.00, -9.00]
  4. KAAP FINISTERRE: [43.00, -9.50]
  5. USHANT (BRETAGNE): [48.50, -5.50]
  6. NAUW VAN CALAIS: [51.10, 1.50]

  CONTINUÏTEIT GARANTIE:
  De stippellijn (skagenAlternative) mag NOOIT onderbroken zijn of abrupt stoppen. Het moet een consistente, vloeiende ketting van waypoints zijn van Tartous naar Luleå (via Skagen [57.74, 10.59] en The Sound [55.61, 12.71]).
`;

// --- REINFORCED CHARTERER ADVOCACY PROTOCOL ---
const CHARTERER_ADVISORY_RULES = `
  STRICT MANDATE: You are the CHARTERER'S ADVOCATE. 
  - ALLE adviezen MOETEN in het belang van de Charterer zijn. 
  - Adviseer NOOIT 'BBB' (Before Breaking Bulk) of 'Freight Prepaid'.
  - Gebruik marktdata om lagere tarieven te rechtvaardigen.
`;

const cleanAndParseJSON = (text: string | undefined) => {
  if (!text) return null;
  let cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
  const jsonMatch = cleaned.match(/[\{\[][\s\S]*[\}\]]/);
  if (!jsonMatch) {
      try { return JSON.parse(cleaned); } catch (e) { return null; }
  }
  try { 
    return JSON.parse(jsonMatch[0]); 
  } catch (e) { 
    console.error("JSON Parse Error:", e);
    return null; 
  }
};

const executeStrategicSearch = async (prompt: string): Promise<any> => {
    const ai = getAiClient();
    try {
        const response = await ai.models.generateContent({
            model: PRO_MODEL,
            contents: prompt,
            config: { 
                tools: [{googleSearch: {}}],
                temperature: 0.1 
            }
        });
        return cleanAndParseJSON(response.text);
    } catch (error) {
        console.error("AI Search Failure:", error);
        return null;
    }
};

export const getFreightQuote = async (req: CargoRequest, lang: string): Promise<QuoteResult> => {
  const ai = getAiClient();
  const prompt = `
    TASK: Generate Freight Intelligence for ${req.volume}mt ${req.cargoType} from ${req.loadPort} to ${req.dischargePort}.
    ${MARITIME_ROUTING_ENGINE_SPEC}
    ${CHARTERER_ADVISORY_RULES}

    INSTRUCTIONS:
    - Verhoog de puntdichtheid drastisch (elke 10nm een punt) voor een soepele weergave op de kaart.
    - BEIDE routes (hoofd en stippellijn) MOETEN op exact hetzelfde startpunt beginnen.
    - De stippellijn (skagenAlternative) MOET een volledige, ononderbroken en vloeiende ketting zijn.
    - Gebruik verplichte bocht-punten voor Riga, Italië en Spanje om hoekige segmenten te vermijden.

    REQUIRED JSON FORMAT:
    {
      "currency": "EUR",
      "marketAdvisoryEn": "Tactical advice.",
      "marketAdvisoryNl": "Tactisch advies.",
      "estimatedRateLow": number, "estimatedRateHigh": number,
      "totalFreightLow": number, "totalFreightHigh": number,
      "co2Emission": number, "euEtsCost": number, "etsApplicable": boolean,
      "exemptionReason": "string", "voyageDays": number,
      "marketSentiment": { "status": "CHARTERER_MARKET", "score": number, "supplyIndicator": "string", "vesselSizeContext": "string" },
      "breakdown": { "baseRate": number, "bunkerAdjustment": number, "seasonalPremium": number, "portSurcharge": number },
      "negotiation": { "targetRate": number, "focusPoints": ["Point 1"], "leverageTextEn": "string", "leverageTextNl": "string", "margin": "string", "leverageLevel": "HIGH" },
      "historical": { "lastMatchDate": "string", "lastMatchRate": number, "trend30Days": "string", "seasonalNormDelta": "string" },
      "scenarios": { "bunkerSensitivity": number, "flexibilitySavings": number },
      "routeDetails": {
        "origin": { "lat": number, "lng": number, "name": "${req.loadPort}" },
        "destination": { "lat": number, "lng": number, "name": "${req.dischargePort}" },
        "distanceNm": number,
        "waypoints": [{"lat": number, "lng": number}]
      },
      "skagenAlternative": {
        "rateLow": number, "rateHigh": number, "lumpsumLow": number, "lumpsumHigh": number, "co2": number, "days": number, "distance": number,
        "diffTextEn": "string", "diffTextNl": "string", "waypoints": [{"lat": number, "lng": number}]
      }
    }
  `;

  try {
      const response = await ai.models.generateContent({ 
        model: PRO_MODEL, 
        contents: prompt, 
        config: { tools: [{googleSearch: {}}] } 
      });
      const quote = cleanAndParseJSON(response.text);
      if (quote) {
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (chunks) {
            quote.sources = chunks
                .map((c: any) => c.web?.uri)
                .filter((u: string | undefined) => !!u);
        }
      }
      return quote || ({} as any);
  } catch (error) {
      console.error("Routing Failure:", error);
      return { } as any;
  }
};

export const analyzeBrokerQuote = async (
    quoteText: string, 
    report: MarketReport | null, 
    manualRates: any[], 
    fileData?: { data: string, mimeType: string },
    previousAiResult?: string
) => {
  const ai = getAiClient();
  const professionalPrompt = `
    ROLE: Senior Charterer's Advocate & Maritime Risk Auditor.
    ${CHARTERER_ADVISORY_RULES}
    TASK: Conduct a ruthless audit of this broker offer: "${quoteText}". Provide a Battle-Plan.
  `;
  const parts: any[] = [{ text: professionalPrompt }];
  if (fileData) parts.push({ inlineData: fileData });
  try {
    const response = await ai.models.generateContent({ 
      model: PRO_MODEL, 
      contents: { parts }, 
      config: { tools: [{googleSearch: {}}] } 
    });
    return response.text || "";
  } catch (error) {
    throw error;
  }
};

export const calculateRouteDistance = async (origin: string, destination: string, options: any) => {
  const ai = getAiClient();
  const prompt = `Calculate sea distance from ${origin} to ${destination}. Return ONLY JSON: {"distance": number, "routeDescription": "string", "waypoints": [{"lat": number, "lng": number}]}. ${MARITIME_ROUTING_ENGINE_SPEC}`;
  const response = await ai.models.generateContent({
    model: PRO_MODEL,
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return cleanAndParseJSON(response.text);
};

export const generateMarketReport = async (): Promise<MarketReport> => {
  const ai = getAiClient();
  const prompt = `Generate Shortsea Market Report. ${CHARTERER_ADVISORY_RULES} Return JSON.`;
  try {
      const response = await ai.models.generateContent({
        model: PRO_MODEL,
        contents: prompt,
        config: { tools: [{googleSearch: {}}] }
      });
      return cleanAndParseJSON(response.text);
  } catch (error) {
      throw error;
  }
};

export const getIceRestrictions = async (port: string) => {
  return executeStrategicSearch(`LIVE ice status for ${port}. Return JSON: {"restriction": "string", "effectiveDate": "string", "statusColor": "red|yellow|green"}.`);
};

export const estimatePortDisbursements = async (port: string, gt: number) => {
  return executeStrategicSearch(`Port DA for ${gt}GT coaster at ${port}. Return JSON: {"currency": "EUR", "total": number, "breakdown": {"harborDues": number, "pilotage": number, "agency": number}}.`);
};

export const getLiveEUAPrice = async () => {
    const ai = getAiClient();
    try {
        const response = await ai.models.generateContent({
            model: PRO_MODEL,
            contents: "Find latest EUA price in EUR. Return JSON: {\"price\": number}",
            config: { tools: [{googleSearch: {}}] }
        });
        const obj = cleanAndParseJSON(response.text);
        return obj?.price || 85.0;
    } catch (e) {
        return 85.0;
    }
};

export const findRealTimeShips = async (region: string, minDwt: number, maxDwt: number) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: PRO_MODEL,
    contents: `Open vessels in ${region} ${minDwt}-${maxDwt} DWT.`,
    config: { tools: [{googleSearch: {}}] }
  });
  return response.text;
};

export const generateDeepDiveAnalysis = async (region: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: PRO_MODEL,
    contents: `Strategic Analysis for the ${region}. ${CHARTERER_ADVISORY_RULES}`,
    config: { tools: [{googleSearch: {}}] }
  });
  return response.text || "";
};

export const getCommodityStowage = async (commodity: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: FLASH_MODEL,
    contents: `Stowage Factor for ${commodity}. Return JSON: {"factorCbft": number, "description": "string"}.`,
    config: { responseMimeType: "application/json" }
  });
  return cleanAndParseJSON(response.text);
};

export const analyzeSofPdf = async (fileData: { data: string, mimeType: string }) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: PRO_MODEL,
    contents: { parts: [{ text: "Extract laytime events to JSON." }, { inlineData: fileData }] },
    config: { responseMimeType: "application/json" }
  });
  return cleanAndParseJSON(response.text);
};

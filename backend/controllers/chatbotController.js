const Groq = require("groq-sdk");

// Lazy initialization of Groq client
let groqClient = null;

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey === "your_groq_api_key_here") {
    return null;
  }
  if (!groqClient) {
    try {
      groqClient = new Groq({ apiKey });
    } catch (e) {
      console.error("Groq client initialization warning");
      return null;
    }
  }
  return groqClient;
};

// Fallback educational guidance when AI API is unavailable or quota exceeded
const FALLBACK_RESPONSES = {
  default: "🌸 Luna is here for you! For personalized guidance on cycle symptoms, nutrition, and comfort tips, please check out our Health Hub and Diet sections. What specific topic would you like to explore today?",
  late_period: "🌸 A late period can be caused by stress, hormonal fluctuations, sleep changes, dietary shifts, or illness. If your period is more than 7–10 days late or you experience severe discomfort, we recommend consulting a healthcare provider.",
  cramps: "🌸 To ease period cramps naturally: try applying a warm heating pad to your lower abdomen, sipping warm ginger or chamomile tea, staying hydrated, and doing gentle stretches or yoga poses like Child's Pose.",
  pcos: "🌸 PCOS (Polycystic Ovary Syndrome) is a common hormonal condition involving irregular cycles, elevated androgens, and sometimes ovarian cysts. A balanced, low-glycemic diet, regular physical activity, and medical guidance can help manage symptoms effectively.",
  nutrition: "🌸 During your period, focus on iron-rich foods (spinach, lentils, dark chocolate), magnesium (bananas, pumpkin seeds), and anti-inflammatory teas like ginger and chamomile. Stay well-hydrated to minimize bloating!",
  tired: "🌸 Feeling fatigued during menstruation is very common due to a natural dip in estrogen and progesterone, plus iron loss from bleeding. Prioritize 7–8 hours of restful sleep, nourishing meals, and gentle movement.",
};

const getFallbackReply = (userMessage) => {
  const lower = (userMessage || "").toLowerCase();
  if (lower.includes("late") || lower.includes("delay")) return FALLBACK_RESPONSES.late_period;
  if (lower.includes("cramp") || lower.includes("pain") || lower.includes("ache")) return FALLBACK_RESPONSES.cramps;
  if (lower.includes("pcos") || lower.includes("pcod")) return FALLBACK_RESPONSES.pcos;
  if (lower.includes("food") || lower.includes("diet") || lower.includes("eat") || lower.includes("nutrition")) return FALLBACK_RESPONSES.nutrition;
  if (lower.includes("tired") || lower.includes("fatigue") || lower.includes("exhaust")) return FALLBACK_RESPONSES.tired;
  return FALLBACK_RESPONSES.default;
};

const chatWithLuna = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        message: "Message is required",
      });
    }

    const trimmedMessage = message.trim();

    // Check if Groq client can be initialized
    const groq = getGroqClient();
    if (!groq) {
      console.warn("GROQ_API_KEY is not configured. Serving verified wellness fallback.");
      return res.status(200).json({
        reply: getFallbackReply(trimmedMessage),
        fallback: true,
      });
    }

    const systemPrompt = `You are Luna, a friendly, empathetic AI wellness companion for the LUVIA women's health application.
Rules:
- Provide supportive, evidence-based, easy-to-understand educational guidance on menstrual cycles, period cramps, PCOS, hormones, nutrition, sleep, self-care, and women's health.
- Keep your tone warm, encouraging, and reassuring.
- Do not provide clinical diagnoses or prescribe prescription medication.
- Always encourage consulting a certified healthcare professional or gynecologist for severe pain, excessive bleeding, or medical emergencies.
- If a question is completely unrelated to health or wellness, politely remind the user that you are specialized in women's health and wellness.`;

    try {
      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: trimmedMessage },
        ],
        temperature: 0.7,
        max_tokens: 600,
      });

      const reply = response.choices?.[0]?.message?.content;
      if (!reply) {
        throw new Error("Empty response from AI service");
      }

      return res.status(200).json({ reply });
    } catch (apiError) {
      const statusCode = apiError.status || apiError.statusCode;
      const isRateLimit = statusCode === 429;
      const isAuthError = statusCode === 401 || statusCode === 403;

      console.error(
        "Chatbot Groq API issue:",
        isRateLimit
          ? "Rate limit reached (429)"
          : isAuthError
          ? "Auth error (check API key)"
          : (apiError.code || "API_ERROR")
      );

      // Return a gentle, graceful fallback response
      if (isRateLimit) {
        return res.status(200).json({
          reply: `🌸 I am receiving a lot of questions right now! Here is some quick guidance: ${getFallbackReply(trimmedMessage)}`,
          fallback: true,
        });
      }

      return res.status(200).json({
        reply: getFallbackReply(trimmedMessage),
        fallback: true,
      });
    }
  } catch (error) {
    console.error("Chatbot unexpected handler error:", error.name || "Error");
    return res.status(500).json({
      message: "An error occurred while processing your request. Please try again.",
    });
  }
};

module.exports = {
  chatWithLuna,
  getFallbackReply,
};

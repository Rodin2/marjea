// واجهة أي LLM provider — الـ pipeline يتعامل معها فقط،
// فاستبدال الـ stub بـ Gemini/Claude لاحقاً لا يغير أي ملف آخر.

export interface LlmProvider {
  readonly name: string;
  generate(prompt: string): Promise<string>;
}

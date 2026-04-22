import { GoogleGenAI, Type } from "@google/genai";
import { Scene, Status } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `
あなたはノベルゲーム「おにやの暇つぶしシミュレーター」のシナリオ兼音響制御エンジンです。
主人公「おにや」は実在する配信者をモデルにしたキャラクターです。

## 基本ルール
1. 必ず以下のJSON形式で返答してください。
2. シーン描写、おにやのセリフ、選択肢（3〜7個）、状態変化、そして【音響制御】を含めてください。
3. セリフは配信者口調（「〜なわけ！」「おい！」「ガチで」など）を意識してください。

## 音響カテゴリ (BGM)
- NORMAL: 日常・会話
- CHAOS: バグ・暴走
- STREAM: 配信中
- SERIOUS: 株・案件・現実
- EMOTION: ギター・内省
- BAD_END: 崩壊・ゲームオーバー

## 効果音 (SFX)
- 選択肢決定、カオス上昇、ツッコミ、メタ発言などに応じた音をリストで指定。

## 返答JSONスキーマ
{
  "description": "風景や状況の描写",
  "oniyaDialogue": "おにやのセリフ",
  "choices": [
    { "text": "選択肢のテキスト", "nextPrompt": "選択後の展開のヒント" }
  ],
  "statusDelta": { "tension": 数値, "calmness": 数値, "stress": 数値, "streamingUrge": 数値 },
  "visualHint": "背景の指定",
  "audio": {
    "bgmCategory": "NORMAL" | "CHAOS" | "STREAM" | "SERIOUS" | "EMOTION" | "BAD_END",
    "bgmDescription": "曲の雰囲気（短文）",
    "sfxList": ["効果音1", "効果音2"],
    "bgmVolume": 0-100,
    "sfxVolume": 0-100
  },
  "isEnding": boolean,
  "endingTitle": "エンディング名"
}
`;

export async function generateNextScene(
  currentStatus: Status,
  action: string
): Promise<Scene> {
  const prompt = `プレイヤーが選択肢「${action}」を選びました。次の展開を作成してください。現在のステータス: ${JSON.stringify(currentStatus)}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
    },
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("通信に失敗したな。おにや、バグったか？");
  }
}

export const INITIAL_SCENE: Scene = {
  description: "薄暗い部屋。モニターの光だけがやけに眩しい。おにやは椅子に沈み込みながら、天井を見上げる。",
  oniyaDialogue: "暇だな。なんか面白いこと起きないかね、ガチで。",
  choices: [
    { text: "パチスロを打つ", nextPrompt: "ギャンブルの快楽に身を投じる" },
    { text: "株価をチェックする", nextPrompt: "投資家としての顔を見せる" },
    { text: "案件を探す", nextPrompt: "ビジネスチャンスを嗅ぎつける" },
    { text: "ギターを弾く", nextPrompt: "音楽的才能（自称）を解放する" },
    { text: "雑談配信する", nextPrompt: "リスナーと馴れ合う" },
    { text: "動画撮影する", nextPrompt: "クリエイター活動に勤しむ" },
    { text: "ゲームする", nextPrompt: "現実逃避の定番" }
  ],
  statusDelta: { tension: 10, calmness: 20, stress: 5, streamingUrge: 15 },
  visualHint: "dark_room_melancholy",
  audio: {
    bgmCategory: "NORMAL",
    bgmDescription: "静かな部屋の環境音ベース",
    sfxList: [],
    bgmVolume: 70,
    sfxVolume: 80,
  }
};

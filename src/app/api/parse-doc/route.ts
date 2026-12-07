import { NextRequest, NextResponse } from "next/server";
import { extractText } from "unpdf";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB
const MAX_TEXT_CHARS = 8000;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "未接收到文件，请重新选择 .pdf / .txt / .md 文件。" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "文件超过 6MB，请上传精简后的公司简介或宣讲资料。" },
        { status: 400 }
      );
    }

    const fileName = file.name || "公司资料";
    const lower = fileName.toLowerCase();
    let extracted = "";

    if (lower.endsWith(".pdf")) {
      const arrayBuf = await file.arrayBuffer();
      const result = await extractText(new Uint8Array(arrayBuf), {
        mergePages: true,
      });
      extracted = Array.isArray(result.text)
        ? result.text.join("\n")
        : String(result.text || "");
    } else if (
      lower.endsWith(".txt") ||
      lower.endsWith(".md") ||
      lower.endsWith(".csv") ||
      lower.endsWith(".json")
    ) {
      extracted = await file.text();
    } else {
      return NextResponse.json(
        { error: "目前支持 .pdf、.txt、.md 格式的公司资料上传。" },
        { status: 400 }
      );
    }

    const cleaned = extracted
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .slice(0, MAX_TEXT_CHARS);

    if (cleaned.length < 10) {
      return NextResponse.json(
        {
          error:
            "未能从该文件中提取到足够文字（可能是纯图片扫描版 PDF），你可以直接粘贴公司简介或仅输入公司名让 AI 自动起底。",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      fileName,
      text: cleaned,
      charCount: cleaned.length,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "解析文件时遇到格式兼容问题，建议改用 .txt/.md 或直接粘贴公司简介文本。",
      },
      { status: 500 }
    );
  }
}

import { parseRs3Hiscores } from "@/lib/rs3-hiscores";

const HISCORES_URL = "https://secure.runescape.com/m=hiscore/index_lite.ws";
const PLAYER_NAME_PATTERN = /^[a-zA-Z0-9 _-]{1,12}$/;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const player = searchParams.get("name")?.trim() ?? "";

  if (!player) {
    return Response.json(
      { error: "Type a RuneScape display name to look up." },
      { status: 400 },
    );
  }

  if (!PLAYER_NAME_PATTERN.test(player)) {
    return Response.json(
      {
        error:
          "RuneScape display names can use letters, numbers, spaces, hyphens, and underscores up to 12 characters.",
      },
      { status: 400 },
    );
  }

  const source = `${HISCORES_URL}?player=${encodeURIComponent(player)}`;
  const response = await fetch(source, {
    headers: {
      Accept: "text/plain",
      "User-Agent": "RS3 Stats Lookup",
    },
    next: {
      revalidate: 60,
    },
  });

  if (response.status === 404) {
    return Response.json(
      { error: `No RS3 hiscores entry was found for "${player}".` },
      { status: 404 },
    );
  }

  if (!response.ok) {
    return Response.json(
      { error: "RuneScape hiscores did not respond. Try again in a moment." },
      { status: 502 },
    );
  }

  try {
    const hiscores = parseRs3Hiscores(await response.text(), {
      player,
      source,
    });

    return Response.json(hiscores, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return Response.json(
      { error: "RuneScape returned stats in an unexpected format." },
      { status: 502 },
    );
  }
}

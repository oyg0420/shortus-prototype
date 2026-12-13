// 유튜브 주소에서 영상 id를 뽑는다. watch, youtu.be, shorts, embed 주소를 받는다
export function parseYoutube(input: string): { id: string; url: string; shorts: boolean } | null {
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m)\./, "");
  let id: string | null = null;
  let shorts = false;

  if (host === "youtu.be") id = u.pathname.slice(1);
  else if (host === "youtube.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v");
    else {
      const m = u.pathname.match(/^\/(shorts|embed|live)\/([^/]+)/);
      if (m) {
        id = m[2];
        shorts = m[1] === "shorts";
      }
    }
  }
  if (!id || !/^[\w-]{11}$/.test(id)) return null;
  return { id, url: `https://www.youtube.com/watch?v=${id}`, shorts };
}

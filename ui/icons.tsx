// 쇼츠 화면과 버튼에 쓰는 선 아이콘. 굵기와 크기는 글자를 따른다
const base = { width: "1em", height: "1em", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const IconBack = () => (<svg {...base}><path d="M15 6l-6 6 6 6" /></svg>);
export const IconSearch = () => (<svg {...base}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>);
export const IconMore = () => (<svg {...base}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></svg>);
export const IconLike = () => (<svg {...base}><path d="M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 1H7" /></svg>);
export const IconShare = () => (<svg {...base}><path d="M14 5l7 7-7 7M21 12H9a6 6 0 0 0-6 6" /></svg>);
export const IconBookmark = () => (<svg {...base}><path d="M6 3h12v18l-6-4-6 4z" /></svg>);
export const IconComment = () => (<svg {...base}><path d="M4 4h16v12H8l-4 4z" /><path d="M8 9h8M8 12h5" /></svg>);
export const IconRemix = () => (<svg {...base}><path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4" /></svg>);
export const IconDownload = () => (<svg {...base}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>);
export const IconUpload = () => (<svg {...base}><path d="M12 20V9M7 14l5-5 5 5M5 4h14" /></svg>);
export const IconPalette = () => (<svg {...base}><path d="M12 3a9 9 0 1 0 0 18c1 0 2-1 2-2s-1-2 0-3h2a5 5 0 0 0 5-5c0-4-4-8-9-8z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7" r="1" /></svg>);
export const IconFilm = () => (<svg {...base}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" /></svg>);
export const IconStamp = () => (<svg {...base}><path d="M9 3h6l-1 8h3a2 2 0 0 1 2 2v3H5v-3a2 2 0 0 1 2-2h3zM5 20h14" /></svg>);
export const IconFocus = () => (<svg {...base}><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" /><circle cx="12" cy="12" r="3" /></svg>);
export const IconEraser = () => (<svg {...base}><path d="M7 21h10M4 15l9-9 6 6-7 7H7z" /></svg>);
export const IconMonitor = () => (<svg {...base}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>);
export const IconGift = () => (<svg {...base}><rect x="3" y="8" width="18" height="4" /><path d="M5 12v9h14v-9M12 8v13M12 8a3 3 0 1 1 3-3c0 1.7-3 3-3 3zM12 8a3 3 0 1 0-3-3c0 1.7 3 3 3 3z" /></svg>);
export const IconCheckCircle = () => (<svg {...base}><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>);
export const IconPlus = () => (<svg {...base}><path d="M12 5v14M5 12h14" /></svg>);
export const IconYoutube = () => (<svg width="1em" height="1em" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" /><path d="M10 9l5 3-5 3z" fill="white" /></svg>);

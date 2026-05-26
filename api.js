async function lookupWord(word) {
  const result = { en: '', cn: '' };

  // English definition from Free Dictionary API
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    if (res.ok) {
      const data = await res.json();
      const def = data[0]?.meanings[0]?.definitions[0]?.definition;
      if (def) result.en = def;
    }
  } catch (_) {}

  // Chinese translation via MyMemory
  if (result.en) {
    try {
      const q = encodeURIComponent(result.en);
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${q}&langpair=en|zh`);
      if (res.ok) {
        const data = await res.json();
        const tr = data.responseData?.translatedText;
        if (tr && tr !== result.en) result.cn = tr;
      }
    } catch (_) {}
  }

  return result;
}

(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  const global = typeof globalThis !== "undefined" ? globalThis : root;
  global.WorldSign = Object.assign(global.WorldSign || {}, api);
  if (typeof document !== "undefined") install(global.WorldSign);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const STRINGS = {
    en: {
      skip: "Skip to content",
      ui_language: "Interface language",
      nav_dictionary: "Dictionary",
      nav_learn: "Learn",
      nav_flashcards: "Flashcards",
      nav_sources: "Data sources",
      nav_contribute: "Contribute",
      nav_about: "About",
      theme_to_dark: "Switch to dark theme",
      theme_to_light: "Switch to light theme",
      menu_open: "Open menu",
      menu_close: "Close menu",
      hero_eyebrow: "A community-led open project",
      hero_title: "Every sign has a story.",
      hero_desc: "Explore sign languages as distinct, living languages — documented with respect, consent and community review.",
      explore_dictionary: "Explore dictionary",
      msl_note: "is included as a priority research area.",
      directory_eyebrow: "Explore",
      directory_title: "Sign dictionary",
      search_label: "Search signs",
      search_placeholder: "Search a word, meaning or sign ID…",
      filter_language: "Sign language",
      filter_category: "Category",
      all_languages: "All languages",
      all_categories: "All categories",
      load_more: "Show more entries",
      details: "Details",
      priority: "Priority",
      priority_research: "Myanmar priority research",
      research_directory: "Research directory",
      loading_entries: "Loading dictionary…",
      loading_sources: "Loading sources…",
      dictionary_unavailable: "Dictionary unavailable",
      sources_unavailable: "Sources unavailable",
      load_error: "Could not load dictionary data. Serve this folder with a local web server.",
      empty_results: "No entries match your search. Clear the filters to see the full catalog.",
      result_zero: "0 entries",
      result_one: "1 entry",
      result_entries: "{total} entries",
      result_showing: "Showing {shown} of {total} entries",
      sources_eyebrow: "Research catalogue",
      sources_title: "Collected data & sources",
      sources_desc: "Verified dataset descriptions and access links. Media and lexical entries are not copied unless their reuse rights are confirmed.",
      source_count: "{count} documented sources",
      languages_label: "Languages: {list}",
      licence_label: "Licence: {name}",
      open_source: "Open original source",
      catalog_notice: "This dictionary publishes the full catalog of 55,284 entries, including every language file shipped with the site. Fifteen Myanmar Sign Language phrases from MSL4Emergency are source-documented and still need community review; they are not approved isolated signs. That corpus has 558 videos, and individual video-to-entry alignment has not been verified here. Its licence is CC BY-NC-SA 4.0 (non-commercial, with attribution and share-alike). Other imported entries are waiting for the same review.",
      playlist_link: "Browse the MSL4Emergency sample video playlist (48 videos)",
      principles_eyebrow: "Our principles",
      principles_title: "Language first. Community always.",
      principle_1_title: "Not universal",
      principle_1_body: "Sign languages have their own grammar, vocabulary and regional variation. They are not interchangeable.",
      principle_2_title: "Consent matters",
      principle_2_body: "Images and videos require documented permission and clear reuse terms.",
      principle_3_title: "Reviewed by people",
      principle_3_body: "Entries stay marked for review until qualified community reviewers approve them.",
      footer_tagline: "Open-source code · Community-governed language data",
      close_details: "Close sign details",
      meaning_missing: "No written meaning is stored for this entry.",
      media_unavailable: "Visual sign media not available.",
      transcription_prefix: "Sign transcription:",
      dialog_language: "Language",
      dialog_category: "Category",
      dialog_status: "Status",
      dialog_transcription: "Transcription",
      dialog_licence: "Licence",
      dialog_recorded: "Recorded gloss",
      uncategorized: "Uncategorized",
      view_source: "View original corpus and attribution",
      external_page: "External dictionary page",
      open_media: "Open approved media",
      video_note: "Source data records an external video URL. WorldSign does not host, play, or redistribute that video.",
      unlabeled_sign: "Unlabeled sign",
      imported_sign: "Imported sign",
      new_tab: "(opens in a new tab)",
      learn_eyebrow: "Learn",
      learn_title: "Learning studio",
      learn_notice: "Practice material appears only when approved dictionary entries are available. No placeholder gestures are presented as real signs.",
      stat_published: "Published signs",
      stat_reviewed: "Reviewed",
      stat_progress: "Saved progress",
      open_flashcards: "Open flashcards",
      study_heading: "Study cards",
      study_empty: "No approved study cards are available yet. Check back after community-reviewed entries are published.",
      study_hidden: "Meaning hidden. Select reveal.",
      reveal: "Reveal meaning",
      known: "I know this",
      learn_error: "Dictionary data could not be loaded.",
      flash_title: "Flashcards",
      flash_lede: "Approved entries only. No invented signs.",
      flash_loading: "Loading…",
      flash_empty: "No approved entries available yet.",
      next_card: "Next card",
      back_learn: "Back to Learn",
      contrib_eyebrow: "Contribute",
      contrib_title: "Contribute a sign",
      contrib_notice: "Submissions are downloaded as JSON for a maintainer to review. This form does not publish content or upload media.",
      contrib_send: "After the file downloads, attach it to a GitHub issue or pull request. A maintainer reviews it before anything is added to the dictionary.",
      open_issue: "Open a GitHub issue",
      entry_id: "Entry ID",
      id_placeholder: "ysm-hello-001",
      sign_language: "Sign language",
      gloss_label: "Gloss / label",
      category: "Category",
      meaning_label: "Meaning and usage notes",
      region: "Region / variant",
      region_placeholder: "e.g. Yangon",
      source_url: "Source URL",
      media_url: "Approved media URL (optional)",
      license: "Media licence / permission",
      license_placeholder: "Exact licence or permission record",
      consent: "I confirm documented permission exists to submit this media and metadata for the stated use.",
      generate: "Generate submission JSON",
      output_heading: "Submission JSON",
      download: "Download JSON",
      id_error: "Entry ID must use lowercase letters, numbers, and hyphens.",
      url_error: "Source and media URLs must be empty or start with https://.",
      loading_choices: "Loading languages…"
    },
    my: {
      skip: "အကြောင်းအရာသို့ ကျော်ရန်",
      ui_language: "ပြသရန် ဘာသာစကား",
      nav_dictionary: "အဘိဓာန်",
      nav_learn: "လေ့လာရန်",
      nav_flashcards: "အလွတ်ကတ်များ",
      nav_sources: "ရင်းမြစ်များ",
      nav_contribute: "ပါဝင်ကူညီရန်",
      nav_about: "အကြောင်း",
      theme_to_dark: "အမှောင်သွင်ပြင်သို့ ပြောင်းရန်",
      theme_to_light: "အလင်းသွင်ပြင်သို့ ပြောင်းရန်",
      menu_open: "မီနူးဖွင့်ရန်",
      menu_close: "မီနူးပိတ်ရန်",
      hero_eyebrow: "အသိုင်းအဝိုင်းဦးဆောင်သော ပွင့်လင်းစီမံကိန်း",
      hero_title: "လက်ဟန်တိုင်းတွင် အဓိပ္ပာယ်ရှိသည်။",
      hero_desc: "လက်ဟန်ဘာသာစကားများကို သီးခြားအသက်ဝင်သော ဘာသာစကားများအဖြစ် လေးစားမှု၊ သဘောတူညီချက်နှင့် လူမှုအသိုင်းအဝိုင်းစိစစ်မှုတို့ဖြင့် လေ့လာပါ။",
      explore_dictionary: "အဘိဓာန်ကြည့်ရန်",
      msl_note: "ကို ဦးစားပေးသုတေသနအဖြစ် ထည့်သွင်းထားသည်။",
      directory_eyebrow: "ရှာဖွေရန်",
      directory_title: "လက်ဟန်အဘိဓာန်",
      search_label: "လက်ဟန်များ ရှာရန်",
      search_placeholder: "စကားလုံး၊ အဓိပ္ပာယ် သို့မဟုတ် ID ဖြင့် ရှာပါ…",
      filter_language: "လက်ဟန်ဘာသာစကား",
      filter_category: "အမျိုးအစား",
      all_languages: "ဘာသာစကားအားလုံး",
      all_categories: "အမျိုးအစားအားလုံး",
      load_more: "နောက်ထပ်ကြည့်ရန်",
      details: "အသေးစိတ်",
      priority: "ဦးစားပေး",
      priority_research: "မြန်မာ ဦးစားပေးသုတေသန",
      research_directory: "သုတေသနလမ်းညွှန်",
      loading_entries: "အဘိဓာန် ဖတ်နေသည်…",
      loading_sources: "ရင်းမြစ်များ ဖတ်နေသည်…",
      dictionary_unavailable: "အဘိဓာန် မရနိုင်ပါ",
      sources_unavailable: "ရင်းမြစ်များ မရနိုင်ပါ",
      load_error: "အဘိဓာန်ဒေတာ မဖတ်နိုင်ပါ။ ဤဖိုဒါကို ဒေသခံ ဝက်ဘ်ဆာဗာဖြင့် ဖွင့်ပါ။",
      empty_results: "ကိုက်ညီသော စာရင်းမရှိပါ။ ကတ်တလောက်တစ်ခုလုံးကြည့်ရန် စစ်ထုတ်မှုကို ရှင်းပါ။",
      result_zero: "စာရင်း 0",
      result_one: "စာရင်း 1",
      result_entries: "စာရင်း {total}",
      result_showing: "စာရင်း {total} ခုအနက် {shown} ခု ပြထားသည်",
      sources_eyebrow: "သုတေသနကတ်တလောက်",
      sources_title: "စုစည်းထားသော ဒေတာနှင့် ရင်းမြစ်များ",
      sources_desc: "အတည်ပြုထားသော ဒေတာစုဖော်ပြချက်များနှင့် ဝင်ရောက်ရန်လင့်များ။ ပြန်လည်အသုံးပြုခွင့် မအတည်ပြုရသေးလျှင် မီဒီယာနှင့် ဝေါဟာရများကို ကူးယူမထားပါ။",
      source_count: "မှတ်တမ်းတင်ထားသော ရင်းမြစ် {count} ခု",
      languages_label: "ဘာသာစကားများ — {list}",
      licence_label: "လိုင်စင် — {name}",
      open_source: "မူရင်းရင်းမြစ်ကို ဖွင့်ရန်",
      catalog_notice: "ဤအဘိဓာန်သည် ဘာသာစကားဖိုင်အားလုံးအပါအဝင် စာရင်း ၅၅,၂၈၄ ခုပါ ကတ်တလောက်တစ်ခုလုံးကို ထုတ်ဝေသည်။ MSL4Emergency မှ မြန်မာလက်ဟန်ဘာသာစကား စကားစု ၁၅ ခုကို ရင်းမြစ်မှတ်တမ်းတင်ထားပြီး အသိုင်းအဝိုင်းစိစစ်ရန် ကျန်ရှိသည်။ ၎င်းတို့သည် အတည်ပြုထားသော သီးခြားလက်ဟန်များ မဟုတ်ပါ။ ထိုကော်ပက်တွင် ဗီဒီယို ၅၅၈ ခုရှိပြီး ဗီဒီယိုတစ်ခုချင်းနှင့် စာရင်းချိတ်ဆက်မှုကို ဤနေရာတွင် မစစ်ဆေးရသေးပါ။ လိုင်စင်မှာ CC BY-NC-SA 4.0 (စီးပွားရေးမဟုတ်၊ ရည်ညွှန်းချက်နှင့် အလားတူမျှဝေမှု) ဖြစ်သည်။ အခြားထည့်သွင်းထားသော စာရင်းများလည်း ထိုစိစစ်မှုကို စောင့်နေသည်။",
      playlist_link: "MSL4Emergency နမူနာဗီဒီယိုစာရင်း (ဗီဒီယို ၄၈ ခု) ကို ကြည့်ရန်",
      principles_eyebrow: "ကျွန်ုပ်တို့၏ မူများ",
      principles_title: "ဘာသာစကားကို ဦးစားပေး၊ အသိုင်းအဝိုင်းကို အမြဲလေးစားပါ။",
      principle_1_title: "တစ်ကမ္ဘာလုံးသုံး မဟုတ်ပါ",
      principle_1_body: "လက်ဟန်ဘာသာစကားများတွင် ကိုယ်ပိုင်သဒ္ဒါ၊ ဝေါဟာရနှင့် ဒေသအလိုက်ကွဲပြားမှုရှိသည်။ တစ်ခုနှင့်တစ်ခု အစားမထိုးနိုင်ပါ။",
      principle_2_title: "သဘောတူညီချက် အရေးကြီးသည်",
      principle_2_body: "ဓာတ်ပုံနှင့် ဗီဒီယိုများအတွက် မှတ်တမ်းတင်ထားသော ခွင့်ပြုချက်နှင့် ရှင်းလင်းသော ပြန်လည်အသုံးပြုမှုစည်းကမ်း လိုအပ်သည်။",
      principle_3_title: "လူများက စိစစ်သည်",
      principle_3_body: "အရည်အချင်းပြည့် အသိုင်းအဝိုင်းစိစစ်သူများ အတည်မပြုမီ စာရင်းများကို စိစစ်ရန်ဟု ဆက်လက်မှတ်သားထားသည်။",
      footer_tagline: "ပွင့်လင်းရင်းမြစ်ကုဒ် · အသိုင်းအဝိုင်းက စီမံသော ဘာသာစကားဒေတာ",
      close_details: "လက်ဟန်အသေးစိတ်ကို ပိတ်ရန်",
      meaning_missing: "ဤစာရင်းအတွက် ရေးသားထားသော အဓိပ္ပာယ် မရှိပါ။",
      media_unavailable: "မြင်သာသော လက်ဟန်မီဒီယာ မရှိပါ။",
      transcription_prefix: "လက်ဟန်မှတ်တမ်း —",
      dialog_language: "ဘာသာစကား",
      dialog_category: "အမျိုးအစား",
      dialog_status: "အခြေအနေ",
      dialog_transcription: "မှတ်တမ်း",
      dialog_licence: "လိုင်စင်",
      dialog_recorded: "မှတ်တမ်းတင်ထားသော အညွှန်း",
      uncategorized: "အမျိုးအစားမသတ်မှတ်ရသေး",
      view_source: "မူရင်းကော်ပက်နှင့် ရည်ညွှန်းချက်ကို ကြည့်ရန်",
      external_page: "ပြင်ပအဘိဓာန်စာမျက်နှာ",
      open_media: "အတည်ပြုထားသော မီဒီယာကို ဖွင့်ရန်",
      video_note: "ရင်းမြစ်ဒေတာတွင် ပြင်ပဗီဒီယိုလင့်တစ်ခု ပါရှိသည်။ WorldSign သည် ထိုဗီဒီယိုကို လက်ခံထားခြင်း၊ ဖွင့်ပြခြင်း သို့မဟုတ် ပြန်လည်ဖြန့်ဝေခြင်း မပြုပါ။",
      unlabeled_sign: "အညွှန်းမရှိသော လက်ဟန်",
      imported_sign: "ထည့်သွင်းထားသော လက်ဟန်",
      new_tab: "(တဘ်အသစ်တွင် ဖွင့်သည်)",
      learn_eyebrow: "လေ့လာရန်",
      learn_title: "လေ့လာရေးစတူဒီယို",
      learn_notice: "အတည်ပြုထားသော အဘိဓာန်စာရင်းများရှိမှသာ လေ့ကျင့်စရာ ပေါ်ပါသည်။ အစစ်အမှန်လက်ဟန်မဟုတ်သော နေရာဖြည့်ဟန်များကို မပြပါ။",
      stat_published: "ထုတ်ဝေထားသော လက်ဟန်",
      stat_reviewed: "စိစစ်ပြီး",
      stat_progress: "သိမ်းထားသော တိုးတက်မှု",
      open_flashcards: "အလွတ်ကတ်များ ဖွင့်ရန်",
      study_heading: "လေ့လာကတ်များ",
      study_empty: "အတည်ပြုထားသော လေ့လာကတ် မရှိသေးပါ။ အသိုင်းအဝိုင်းစိစစ်ပြီးသော စာရင်းများ ထုတ်ဝေပြီးမှ ပြန်ကြည့်ပါ။",
      study_hidden: "အဓိပ္ပာယ်ကို ဖျောက်ထားသည်။ ပြရန်ကို ရွေးပါ။",
      reveal: "အဓိပ္ပာယ်ပြရန်",
      known: "ဒါကို ကျွန်ုပ်သိသည်",
      learn_error: "အဘိဓာန်ဒေတာ မဖတ်နိုင်ပါ။",
      flash_title: "အလွတ်ကတ်များ",
      flash_lede: "အတည်ပြုထားသော စာရင်းများသာ။ မတီထွင်ထားသော လက်ဟန်များ မပါပါ။",
      flash_loading: "ဖတ်နေသည်…",
      flash_empty: "အတည်ပြုထားသော စာရင်း မရှိသေးပါ။",
      next_card: "နောက်ကတ်",
      back_learn: "လေ့လာရန်သို့ ပြန်ရန်",
      contrib_eyebrow: "ပါဝင်ကူညီရန်",
      contrib_title: "လက်ဟန်တစ်ခု ပေးပို့ရန်",
      contrib_notice: "ပေးပို့ချက်ကို စိစစ်မည့်သူအတွက် JSON အဖြစ် ဒေါင်းလုဒ်လုပ်သည်။ ဤဖောင်သည် အကြောင်းအရာကို မထုတ်ဝေပါ၊ မီဒီယာကိုလည်း မတင်ပါ။",
      contrib_send: "ဖိုင်ဒေါင်းလုဒ်ပြီးလျှင် GitHub issue သို့မဟုတ် pull request တွင် ပူးတွဲပါ။ အဘိဓာန်ထဲ မထည့်မီ ထိန်းသိမ်းသူက စိစစ်သည်။",
      open_issue: "GitHub issue ဖွင့်ရန်",
      entry_id: "စာရင်း ID",
      id_placeholder: "ysm-hello-001",
      sign_language: "လက်ဟန်ဘာသာစကား",
      gloss_label: "အညွှန်း",
      category: "အမျိုးအစား",
      meaning_label: "အဓိပ္ပာယ်နှင့် အသုံးပြုပုံ မှတ်ချက်",
      region: "ဒေသ / အမျိုးကွဲ",
      region_placeholder: "ဥပမာ ရန်ကုန်",
      source_url: "ရင်းမြစ် URL",
      media_url: "အတည်ပြုထားသော မီဒီယာ URL (မထည့်လည်းရ)",
      license: "မီဒီယာလိုင်စင် / ခွင့်ပြုချက်",
      license_placeholder: "လိုင်စင် သို့မဟုတ် ခွင့်ပြုချက်မှတ်တမ်း အတိအကျ",
      consent: "ဖော်ပြထားသော အသုံးပြုမှုအတွက် ဤမီဒီယာနှင့် အချက်အလက်ကို ပေးပို့ရန် မှတ်တမ်းတင်ထားသော ခွင့်ပြုချက်ရှိကြောင်း အတည်ပြုပါသည်။",
      generate: "ပေးပို့ရန် JSON ထုတ်ရန်",
      output_heading: "ပေးပို့ချက် JSON",
      download: "JSON ဒေါင်းလုဒ်လုပ်ရန်",
      id_error: "စာရင်း ID တွင် စာလုံးသေး၊ ဂဏန်းနှင့် ဟိုင်ဖန်သာ သုံးရပါမည်။",
      url_error: "ရင်းမြစ်နှင့် မီဒီယာ URL များသည် ဗလာဖြစ်ရမည်၊ သို့မဟုတ် https:// ဖြင့် စရမည်။",
      loading_choices: "ဘာသာစကားများ ဖတ်နေသည်…"
    }
  };

  const STATUS = {
    en: {
      draft: "Draft",
      "in-review": "In review",
      approved: "Approved",
      rejected: "Rejected",
      "needs-consent": "Needs consent",
      "needs-review": "Needs review",
      "source-documented-needs-community-review": "Source documented, needs community review",
      "source-imported-needs-community-review": "Imported from a source, needs community review"
    },
    my: {
      draft: "မူကြမ်း",
      "in-review": "စိစစ်ဆဲ",
      approved: "အတည်ပြုပြီး",
      rejected: "ပယ်ချထားသည်",
      "needs-consent": "ခွင့်ပြုချက် လိုအပ်သည်",
      "needs-review": "စိစစ်ရန် လိုအပ်သည်",
      "source-documented-needs-community-review": "ရင်းမြစ်မှတ်တမ်းရှိပြီး အသိုင်းအဝိုင်းစိစစ်ရန် ကျန်သည်",
      "source-imported-needs-community-review": "ရင်းမြစ်မှ ထည့်သွင်းထားပြီး အသိုင်းအဝိုင်းစိစစ်ရန် ကျန်သည်"
    }
  };

  const CATEGORIES = {
    en: {
      greetings: "Greetings",
      numbers: "Numbers",
      family: "Family",
      "daily-life": "Daily life",
      education: "Education",
      emergency: "Emergency",
      food: "Food",
      time: "Time",
      health: "Health",
      safety: "Safety",
      disaster: "Disaster"
    },
    my: {
      greetings: "နှုတ်ဆက်ခြင်း",
      numbers: "ကိန်းဂဏန်း",
      family: "မိသားစု",
      "daily-life": "နေ့စဉ်ဘဝ",
      education: "ပညာရေး",
      emergency: "အရေးပေါ်",
      food: "အစားအသောက်",
      time: "အချိန်",
      health: "ကျန်းမာရေး",
      safety: "ဘေးကင်းရေး",
      disaster: "ဘေးအန္တရာယ်"
    }
  };

  let lang = "en";

  function getLang() {
    return lang;
  }

  function readStoredLang() {
    try {
      const stored = localStorage.getItem("worldsign-lang");
      if (stored === "my" || stored === "en") return stored;
    } catch (error) {
      /* keep English */
    }
    return "en";
  }

  function t(key, vars, language) {
    const code = language || lang;
    const table = STRINGS[code] || STRINGS.en;
    let text = table[key] || STRINGS.en[key] || key;
    if (vars) {
      text = text.replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] == null ? match : String(vars[name]);
      });
    }
    return text;
  }

  function statusLabel(code, language) {
    const key = String(code || "needs-review");
    const codeLang = language || lang;
    const table = STATUS[codeLang] || STATUS.en;
    if (table[key]) return table[key];
    if (STATUS.en[key]) return STATUS.en[key];
    return key.replace(/-/g, " ");
  }

  function categoryLabel(id, language) {
    const code = language || lang;
    const table = CATEGORIES[code] || CATEGORIES.en;
    return table[id] || CATEGORIES.en[id] || id;
  }

  function cleanUrl(value) {
    if (typeof value !== "string") return "";
    return value.trim().replace(/^['"]+|['"]+$/g, "").trim();
  }

  function humanHint(value) {
    const cleaned = cleanUrl(value);
    if (!/^https?:\/\//i.test(cleaned)) return "";
    let path = cleaned;
    try {
      path = new URL(cleaned).pathname;
    } catch (error) {
      return "";
    }
    const parts = path.split("/").filter(Boolean);
    const last = decodeURIComponent(parts[parts.length - 1] || "").replace(/\.[a-z0-9]+$/i, "");
    const words = last.split(/[-_]+/).filter(function (part) {
      return part && !/^\d+$/.test(part) && !/^(tecken|mp4|mov|webm|html|gloss|words|ord|movies)$/i.test(part);
    });
    const label = words.join(" ");
    return label.length >= 2 ? label : "";
  }

  function displayGloss(sign, language) {
    const gloss = String(sign && sign.gloss != null ? sign.gloss : "").trim();
    const sourceData = sign && sign.sourceData && typeof sign.sourceData === "object" ? sign.sourceData : {};
    const synset = (sign && sign.source && sign.source.synset) || sourceData.synset || sourceData.signidwordnet || "";
    const placeholder = !gloss || /^none$/i.test(gloss) || /^[a-z]{2,8}:lemma$/i.test(gloss);
    const urlGloss = /^https?:\/\//i.test(gloss);
    if (!placeholder && !urlGloss) return gloss;
    const hint = humanHint(sourceData.links) || humanHint(sourceData.video) || humanHint(gloss);
    if (hint) return hint;
    const prefix = t(urlGloss ? "imported_sign" : "unlabeled_sign", null, language);
    if (synset) return prefix + " (" + synset + ")";
    return (sign && sign.id) || prefix;
  }

  function apply(scope) {
    const rootNode = scope || (typeof document !== "undefined" ? document : null);
    if (!rootNode) return;
    if (typeof document !== "undefined") document.documentElement.lang = lang;
    rootNode.querySelectorAll("[data-i18n]").forEach(function (el) {
      const value = t(el.dataset.i18n);
      if (value) el.textContent = value;
    });
    rootNode.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
    });
    rootNode.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
  }

  function setLang(next) {
    lang = next === "my" ? "my" : "en";
    return lang;
  }

  return {
    STRINGS: STRINGS,
    STATUS: STATUS,
    t: t,
    getLang: getLang,
    setLang: setLang,
    readStoredLang: readStoredLang,
    statusLabel: statusLabel,
    categoryLabel: categoryLabel,
    displayGloss: displayGloss,
    cleanUrl: cleanUrl,
    apply: apply
  };
});

function install(api) {
  api.setLang(api.readStoredLang());
  function sync(next) {
    api.setLang(next);
    api.apply(document);
    const select = document.getElementById("language-ui");
    if (select) select.value = api.getLang();
  }
  sync(api.getLang());
  const select = document.getElementById("language-ui");
  if (!select) return;
  select.addEventListener("change", function () {
    try {
      localStorage.setItem("worldsign-lang", select.value);
    } catch (error) {
      /* the in-memory language still changes */
    }
    sync(select.value);
    document.dispatchEvent(new CustomEvent("worldsign:language", { detail: api.getLang() }));
  });
}

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.querySelector("[data-site-header]");
  if (header) {
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 16);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navList = document.querySelector("[data-nav-list]");

  if (navToggle && navList) {
    const setNavOpen = (open) => {
      navList.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navList.classList.contains("is-open")) {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        navList.classList.contains("is-open") &&
        !navList.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setNavOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Clipboard Copy Helper
     ------------------------------------------------------------------------ */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
  }

  function flashFeedback(el, message) {
    if (!el) return;
    el.textContent = message;
    window.clearTimeout(el._clearTimer);
    el._clearTimer = window.setTimeout(() => {
      el.textContent = "";
    }, 2600);
  }

  document.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-copy-target], [data-copy-text]");
    if (!btn) return;

    let textToCopy = btn.getAttribute("data-copy-text") || "";
    const targetId = btn.getAttribute("data-copy-target");
    if (targetId) {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        textToCopy = targetEl.textContent.trim();
      }
    }
    if (!textToCopy) return;

    const feedbackId = btn.getAttribute("data-feedback-target");
    const feedbackEl = feedbackId
      ? document.getElementById(feedbackId)
      : btn.parentElement?.querySelector(".copy-feedback");

    try {
      await copyText(textToCopy);
      flashFeedback(feedbackEl, "コピーしました");
    } catch {
      flashFeedback(feedbackEl, "コピーに失敗しました");
    }
  });

  /* ------------------------------------------------------------------------
     Pricing Simulator
     ------------------------------------------------------------------------ */
  const sim = document.querySelector("[data-pricing-sim]");
  if (sim) {
    const mixCountEls = {
      small: sim.querySelector("#sim-mix-small"),
      standard: sim.querySelector("#sim-mix-standard"),
      large: sim.querySelector("#sim-mix-large"),
    };
    const masteringStandardEl = sim.querySelector("#sim-mastering-standard");
    const masteringOwnEl = sim.querySelector("#sim-mastering-own");
    const masteringStemEl = sim.querySelector("#sim-mastering-stem");
    const recDiscountEl = sim.querySelector("#sim-rec-discount-songs");
    const recHoursEl = sim.querySelector("#sim-rec-hours");
    const editVocalEl = sim.querySelector("#sim-edit-vocal");
    const editOtherEl = sim.querySelector("#sim-edit-other");
    const corporateEl = sim.querySelector("#sim-corporate");

    const breakdownEl = sim.querySelector("#sim-breakdown");
    const totalEl = sim.querySelector("#sim-total");
    const totalMobileEl = document.querySelector("#sim-total-mobile");
    const notesEl = sim.querySelector("#sim-notes");
    const copySimBtn = sim.querySelector("#sim-copy-btn");
    const subEls = {
      rec: sim.querySelector("#sim-sub-rec"),
      edit: sim.querySelector("#sim-sub-edit"),
      mix: sim.querySelector("#sim-sub-mix"),
      mastering: sim.querySelector("#sim-sub-mastering"),
    };
    const copySimFeedback = sim.querySelector("#sim-copy-feedback");

    const MIX_TIERS = [
      { key: "small", label: "Mixdown（小規模）", price: 12000 },
      { key: "standard", label: "Mixdown（標準）", price: 17000 },
      { key: "large", label: "Mixdown（大規模）", price: 20000 },
    ];
    const countOf = (el) => Math.max(0, Math.min(30, Number.parseInt(el.value || "0", 10) || 0));

    const yen = (n) => `¥${n.toLocaleString("ja-JP")}`;
    let lastSummaryText = "";
let lastState = null;

    const renderSimulation = () => {
      const mixCounts = MIX_TIERS.map((tier) => ({ ...tier, songs: countOf(mixCountEls[tier.key]) }));
      const mixSongs = mixCounts.reduce((sum, tier) => sum + tier.songs, 0);
      const masteringStandardSongs = countOf(masteringStandardEl);
      const masteringOwnSongs = countOf(masteringOwnEl);
      const masteringStemSongs = countOf(masteringStemEl);
      const recDiscountSongsRaw = countOf(recDiscountEl);
      const recHours = Math.max(0, Math.min(100, Number.parseFloat(recHoursEl.value || "0") || 0));
      const editVocal = Math.max(0, Math.min(100, Number.parseInt(editVocalEl.value || "0", 10) || 0));
      const editOther = Math.max(0, Math.min(100, Number.parseInt(editOtherEl.value || "0", 10) || 0));
      const isCorporate = corporateEl.checked;

      const hasMix = mixSongs > 0;
      recDiscountEl.disabled = !hasMix;
      const recDiscountSongs = Math.min(recDiscountSongsRaw, mixSongs);

      const lines = [];
      let subtotal = 0;
      const serviceTotals = { rec: 0, edit: 0, mix: 0, mastering: 0 };

      if (recHours > 0) {
        const recTotal = Math.round(recHours * 3000);
        subtotal += recTotal;
        serviceTotals.rec += recTotal;
        lines.push({ label: `REC・立会い × ${recHours}h`, value: yen(recTotal) });
      }

      if (editVocal > 0) {
        const vocalTotal = editVocal * 4000;
        subtotal += vocalTotal;
        serviceTotals.edit += vocalTotal;
        lines.push({ label: `EDIT（メインボーカル補正）× ${editVocal}パート`, value: yen(vocalTotal) });
      }
      if (editOther > 0) {
        const otherTotal = editOther * 2000;
        subtotal += otherTotal;
        serviceTotals.edit += otherTotal;
        lines.push({ label: `EDIT（リズム修正・BGV補正など）× ${editOther}パート`, value: yen(otherTotal) });
      }

      if (hasMix) {
        mixCounts.filter((tier) => tier.songs > 0).forEach((tier) => {
          const tierTotal = tier.price * tier.songs;
          subtotal += tierTotal;
          serviceTotals.mix += tierTotal;
          lines.push({ label: `${tier.label} × ${tier.songs}曲`, value: yen(tierTotal) });
        });

        let multiDiscountPerSong = 0;
        let multiDiscountName = "";
        if (mixSongs >= 7) {
          multiDiscountPerSong = 2000;
          multiDiscountName = "アルバム割（7曲以上）";
        } else if (mixSongs >= 4) {
          multiDiscountPerSong = 1000;
          multiDiscountName = "EP割（4〜6曲）";
        }
        if (multiDiscountPerSong > 0) {
          const totalDiscount = multiDiscountPerSong * mixSongs;
          subtotal -= totalDiscount;
          serviceTotals.mix -= totalDiscount;
          lines.push({
            label: `${multiDiscountName}（${yen(multiDiscountPerSong)}/曲引き）× ${mixSongs}曲`,
            value: `-${yen(totalDiscount)}`,
            isDiscount: true,
          });
        }
        if (recDiscountSongs > 0) {
          const totalDiscount = 2000 * recDiscountSongs;
          subtotal -= totalDiscount;
          serviceTotals.mix -= totalDiscount;
          lines.push({
            label: `Rec割（¥2,000/曲引き）× ${recDiscountSongs}曲`,
            value: `-${yen(totalDiscount)}`,
            isDiscount: true,
          });
        }
      }

      if (masteringStandardSongs > 0) {
        const total = 4000 * masteringStandardSongs;
        subtotal += total;
        serviceTotals.mastering += total;
        lines.push({ label: `Mastering（通常）× ${masteringStandardSongs}曲`, value: yen(total) });
      }
      if (masteringOwnSongs > 0) {
        const total = 3000 * masteringOwnSongs;
        subtotal += total;
        serviceTotals.mastering += total;
        lines.push({ label: `Mastering（網本Mix作品）× ${masteringOwnSongs}曲`, value: yen(total) });
      }
      if (masteringStemSongs > 0) {
        const total = 5000 * masteringStemSongs;
        subtotal += total;
        serviceTotals.mastering += total;
        lines.push({ label: `ステムマスタリング × ${masteringStemSongs}曲`, value: yen(total) });
      }


      let finalTotal = subtotal;
      if (isCorporate && subtotal > 0) {
        const tax = Math.round(subtotal * 0.1);
        finalTotal += tax;
        lines.push({
          label: "事務所・法人様経由（+10%）",
          value: `+${yen(tax)}`,
        });
      }

      breakdownEl.innerHTML = "";
      if (lines.length === 0) {
        const li = document.createElement("li");
        li.innerHTML = "<span>依頼したい作業を選んでください</span><span class='tabular'>¥0</span>";
        breakdownEl.appendChild(li);
      } else {
        lines.forEach((line) => {
          const li = document.createElement("li");
          if (line.isDiscount) li.classList.add("is-discount");
          const left = document.createElement("span");
          left.textContent = line.label;
          const right = document.createElement("span");
          right.className = "tabular";
          right.textContent = line.value;
          li.append(left, right);
          breakdownEl.appendChild(li);
        });
      }

      Object.entries(subEls).forEach(([key, el]) => {
        if (el) el.textContent = serviceTotals[key] > 0 ? yen(serviceTotals[key]) : "";
      });
      totalEl.textContent = yen(finalTotal);
      if (totalMobileEl) totalMobileEl.textContent = yen(finalTotal);

      const notes = [];
      if (recHours > 0) {
        notes.push("※REC・立会いは、神奈川県川崎市多摩区からの交通費を別途請求いたします。");
      }
      notes.push("※ライブ録音のミックスダウン、オンラインDTMレッスンは別途お見積り（要相談）となります。");
      notesEl.textContent = notes.join(" ");

      lastState = {
recHours, editVocal, editOther, mixCounts, mixSongs, recDiscountSongs,
masteringStandardSongs, masteringOwnSongs, masteringStemSongs,
isCorporate, lines, finalTotal,
};
lastSummaryText = [
        "【chrysalide sound lab 概算見積もり】",
        ...lines.map((l) => `・${l.label}: ${l.value}`),
        `概算合計: ${yen(finalTotal)}`,
      ].join("\n");
    };

    [
      mixCountEls.small,
      mixCountEls.standard,
      mixCountEls.large,
      masteringStandardEl,
      masteringOwnEl,
      masteringStemEl,
      recDiscountEl,
      recHoursEl,
      editVocalEl,
      editOtherEl,
      corporateEl,
    ].forEach((el) => {
      el.addEventListener("input", renderSimulation);
      el.addEventListener("change", renderSimulation);
    });

   
const templateBtn = sim.querySelector("#sim-template-btn");
const templateWrap = sim.querySelector("#sim-template-wrap");
const templateTextEl = sim.querySelector("#sim-template-text");
const templateCopyBtn = sim.querySelector("#sim-template-copy-btn");

const buildTemplate = () => {
const st = lastState;
if (!st || st.lines.length === 0) return null;
const out = [];
out.push("ご依頼内容");
st.lines.forEach((l) => out.push(`・${l.label}: ${l.value}`));
out.push(`概算合計: ${yen(st.finalTotal)}`);
out.push("");
out.push("・アーティスト名 / バンド名：");
out.push("・担当者名：");
if (st.recHours > 0) {
out.push("");
out.push("Recordingについて");
out.push(`・希望時間：${st.recHours}時間`);
out.push("・収録内容（録音する楽器・パート、人数）：");
out.push("・曲数、楽曲名、テンポ、キー：");
out.push("・ご希望の日程（候補を複数）、スタジオ候補：");
out.push("・ドラム録音の場合、キット構成（タムの数、シンバルの枚数、スネア等の持ち込み有無）：");
out.push("・レンタル機材・アンプ等の希望：");
}
if (st.editVocal > 0 || st.editOther > 0) {
out.push("");
out.push("Editについて");
if (st.editVocal > 0) out.push(`・メインボーカル補正：${st.editVocal}パート`);
if (st.editOther > 0) out.push(`・リズム修正・BGV補正など：${st.editOther}パート`);
out.push("・補正の希望（自然に / しっかり目など）：");
out.push("・素材の形式（マルチトラック / プロジェクトファイル、使用DAW）：");
}
if (st.mixSongs > 0) {
out.push("");
out.push("Mixについて");
out.push("・楽曲名、テンポ、キー：");
out.push("・各曲の編成・トラック数の目安（バンド / 打ち込み / 弾き語り等）：");
if (st.recDiscountSongs > 0) out.push(`・網本がレコーディングした曲（${st.recDiscountSongs}曲）の曲名：`);
out.push("・配信媒体（CD / サブスク / MV等）：");
out.push("・（任意）プリプロ、ラフミックス、リファレンス、ご要望：");
}
const masteringSongs = st.masteringStandardSongs + st.masteringOwnSongs + st.masteringStemSongs;
if (masteringSongs > 0) {
out.push("");
out.push("Masteringについて");
out.push("・楽曲名：");
if (st.masteringOwnSongs > 0) out.push(`・網本がMixした作品：${st.masteringOwnSongs}曲`);
if (st.masteringStemSongs > 0) out.push(`・ステムマスタリング：${st.masteringStemSongs}曲`);
out.push("・配信媒体（CD / サブスク / MV等）：");
out.push("・（任意）リファレンス、ご要望：");
}
out.push("");
out.push("・ご希望の納品時期：");
out.push(`・お支払い：${st.isCorporate? "事務所・法人様経由": "個人"}`);
if (st.editVocal > 0 || st.editOther > 0 || st.mixSongs > 0 || masteringSongs > 0) {
out.push("・ファイル共有サービスURL：");
}
return out.join("\n");
};

templateBtn?.addEventListener("click", () => {
const text = buildTemplate();
if (!text) {
flashFeedback(copySimFeedback, "先に作業を選んでください");
return;
}
templateTextEl.textContent = text;
templateWrap.hidden = false;
templateWrap.scrollIntoView({ behavior: "smooth", block: "nearest"});
});

templateCopyBtn?.addEventListener("click", async () => {
try {
await copyText(templateTextEl.textContent);
flashFeedback(copySimFeedback, "問い合わせ文をコピーしました");
} catch {
flashFeedback(copySimFeedback, "コピーに失敗しました");
}
});

copySimBtn?.addEventListener("click", async () => {
      try {
        await copyText(lastSummaryText);
        flashFeedback(copySimFeedback, "見積もり内訳をコピーしました");
      } catch {
        flashFeedback(copySimFeedback, "コピーに失敗しました");
      }
    });

    renderSimulation();

    const mobileTotalBar = document.querySelector(".sim-mobile-total");
    const simSection = document.querySelector("#simulator");
    if (mobileTotalBar && simSection && "IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          mobileTotalBar.classList.toggle("is-visible", entries[0].isIntersecting);
        },
        { rootMargin: "-15% 0px -15% 0px" }
      ).observe(simSection);
    } else if (mobileTotalBar) {
      mobileTotalBar.classList.add("is-visible");
    }
  }
})();

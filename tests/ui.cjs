const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = "http://127.0.0.1:" + (process.env.PORT || 3000);
const browserErrors = [];
const dataKey = "luniversdamour.experience.v1";
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({
      baseURL: url,
      viewport: { width: 1360, height: 830 },
      reducedMotion: "reduce",
      permissions: ["clipboard-read", "clipboard-write"],
    });
    page.setDefaultTimeout(10000);
    page.on("pageerror", (e) => browserErrors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400 && !r.url().endsWith("/api/image"))
        browserErrors.push(r.url() + " " + r.status());
    });
    page.on("dialog", async (d) => await d.accept());
    const goto = async (path) => {
      const res = await page.goto(path);
      assert.equal(res.status(), 200, path);
      await page.evaluate(() => document.fonts.ready);
    };
    const click = (sel) => page.locator(sel).first().click();
    const text = (sel) => page.locator(sel).first().textContent();
    const visible = (sel) => page.locator(sel).first().waitFor({ state: "visible" });
    const fill = (sel, v) => page.locator(sel).first().fill(v);
    const stored = (key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    await page.addInitScript(() => {
      window.SpeechRecognition = class {
        start() {
          this.onstart?.();
          this.onresult({ resultIndex: 0, results: [[{ transcript: "Bonjour à deux" }]] });
          this.onend?.();
        }
      };
      window.speechSynthesis.speak = (utterance) => {
        window.lastReading = utterance.text;
      };
    });
    await goto("/");
    assert.equal(await page.locator(".category").count(), 6);
    await click(".next");
    await page.waitForFunction(() => document.querySelector(".categories").scrollLeft > 20);
    await click(".previous");
    await page.waitForFunction(() => document.querySelector(".categories").scrollLeft < 2);
    await click("#luniversStyleToggle");
    await click('button[data-style="violet"]');
    await click("#luniversThemeAction");
    await page.keyboard.press("Escape");
    await page.reload();
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), {
      style: "violet",
      theme: "dark",
    });

    await click("#luniversStyleToggle");
    await click('button[data-style="rose"]');
    await click("#luniversThemeAction");
    await page.keyboard.press("Escape");
    await click("#luniversAIFab");
    const chat = page.frameLocator("#luniversAIFrame");
    await chat.locator("#input").waitFor();
    await chat.locator("#menu").click();
    await chat.locator("#newChat").click();
    await chat.locator("#input").press("Escape");
    await page.waitForSelector("dialog[open]", { state: "hidden" });
    console.log("PASS carousel, palette, dark mode persistence and embedded Amour AI dialog");
    await click(".discover summary");
    await click('.discover a[href="#citations"]');
    await click("#nextQuote");
    await click("#favoriteDaily");
    await click("#copyDaily");
    const quote = await text("#dailyQuote");
    assert((await stored("loveFavorites")).includes(quote));
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), quote);
    assert.equal(
      new URL(await page.locator("#shareDaily").getAttribute("href")).searchParams.get("text"),
      quote,
    );
    await page.reload();
    await click(".quotes summary");
    await page.selectOption("#category", "favoris");
    assert.equal(await page.locator("#quotesGrid button").count(), 1);
    await fill("#searchInput", "Veritable");
    await click("#quotesGrid button");
    assert.equal(await text("#dailyQuote"), quote);
    await click("#favoriteDaily");
    assert.equal((await stored("loveFavorites")).length, 0);
    console.log("PASS quote search, favorite persistence, copy and WhatsApp target");
    await page.evaluate(
      (key) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            profile: {
              nickname: "Nadia",
              location: "Dakar",
              seeking: "Échange & découverte",
              about: "Bonjour",
            },
            days: 4,
            done: 7,
            memories: [{ date: "2020-10-08", title: "Souvenir existant", text: "Test" }],
          }),
        ),
      dataKey,
    );
    await goto("/experience.html");
    assert.equal(await page.inputValue("#nickname"), "Nadia");
    assert.equal(await text("#memoryCount"), "1");
    await fill("#nickname", "Aïcha");
    await click('input[value="Voyage"]');
    await click("#saveProfile");
    await page.reload();
    assert.equal(await page.inputValue("#nickname"), "Aïcha");
    assert(await page.isChecked('input[value="Voyage"]'));
    const tab = async (t) => {
      await click('.tabs a[href="#' + t + '"]');
      await visible("#" + t);
    };
    await tab("couple");
    await click("#newCode");
    await click("#copyCode");
    assert.match(await text("#coupleCode"), /^LOVE-\d{4}$/);
    await fill("#partnerCode", "LOVE-5678");
    await click("#connectCouple");
    await tab("compatibilite");
    await click("#runCompat");
    assert.notEqual(await text("#score"), "87%");
    await tab("jeux");
    for (const id of ["know", "truth", "question", "date"]) {
      await click('button[data-type="' + id + '"]');
      assert((await text("#" + id)).length > 9);
    }
    await tab("defis");
    await click(".challengeBtn");
    await page.reload();
    await visible("#defis");
    assert.equal(await text("#done"), "8");
    assert.equal(await text("#days"), "5");
    assert(await page.locator(".challengeBtn").first().isDisabled());
    await tab("journal");
    await fill("#memoryTitle", "Test <b>");
    await fill("#memoryText", "Deuxième souvenir");
    await click("#addMemory");
    await page.reload();
    assert.equal(await text(".entry h3"), "Test <b>");
    assert.equal(await page.locator(".entry").count(), 2);
    assert.equal((await stored(dataKey)).partnerCode, "LOVE-5678");
    console.log(
      "PASS profile, pre-existing data, partner code, compatibility, four games, challenges and diary",
    );
    await tab("messages");
    const prompt = await page.locator(".aiPrompt").first().getAttribute("data-prompt");
    await click(".aiPrompt");
    await visible("#input");
    assert.equal(await page.inputValue("#input"), prompt);
    assert.equal(await page.locator(".msg").count(), 0);
    const response = page.waitForResponse((response) => response.url().endsWith("/api/chat"));
    await click("#send");
    const ai = await (await response).json();
    assert.equal(ai.success, true, JSON.stringify(ai).slice(0, 300));
    await visible(".msg:not(.user) .text");
    console.log("PASS draft and live local chat via " + ai.provider);
    await page.reload();
    await visible(".msg:not(.user) .text");
    await click('[data-act="speak"]');
    assert.equal(
      await page.evaluate(() => window.lastReading),
      await page.locator(".msg:not(.user) .text").first().innerText(),
    );
    await click("#amourVoiceButton");
    assert.equal(await page.inputValue("#input"), "Bonjour à deux");
    await click("#mic");
    assert.equal(await page.inputValue("#input"), "Bonjour à deux Bonjour à deux");
    await fill("#input", "");
    console.log("PASS simulated dictation, append mode and voice reading");
    await click('[data-act="regen"]');
    await page.waitForSelector("#thinking", { state: "hidden" });
    await click("#menu");
    await click("#newChat");
    await visible(".empty");
    await click("#menu");
    await fill("#search", "déclaration");
    assert.equal(await page.locator(".conv").count(), 1);
    await click(".conv [data-id]");
    await visible(".msg.user");
    await click('[data-act="delete"]');
    assert.equal(await page.locator(".msg").count(), 1);
    await click("#menu");
    await fill("#search", "");
    await click(".conv [data-del]");
    await click("#closeSidebar");
    // Les tests n’utilisent pas le quota du fournisseur d’images.
    await page.route("**/api/image", (route) =>
      route.fulfill({
        status: 503,
        json: { error: { message: "La génération d’images n’est pas configurée." } },
      }),
    );
    await click("#imageToggleQuick");
    await fill("#imagePrompt", "Une fleur");
    await click("#generateImage");
    await page.waitForFunction(() =>
      document.querySelector("#imageResult").textContent.includes("pas configurée"),
    );
    await page.route("**/api/image", (route) =>
      route.fulfill({ json: { success: true, data: { url: "/assets/photos/messages.webp" } } }),
    );
    await click("#generateImage");
    await visible(".generated");
    await click("#closeImage");
    console.log("PASS conversation history, regeneration, deletion, simulated image failure and success");
    await page.setViewportSize({ width: 390, height: 844 });
    await goto("/");
    await page.focus("#mobileMenu");
    await page.keyboard.press("Enter");
    await visible("#siteMenu");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#mobileMenu").getAttribute("aria-expanded"), "false");
    await click("#mobileMenu");
    await click(".discover summary");
    await click('.discover a[href="/experience.html#journal"]');
    await visible("#journal");
    assert.equal(await page.locator(".entry").count(), 2);

    await goto("/app/");
    await visible("#aiSuggestions");
    await click("#aiSuggestions button");
    await visible(".ai-message-assistant");
    await click("#mobileNew");
    await visible("#aiSuggestions");
    await click("#mobileHistory");
    await visible("#aiConvList");
    await click(".ai-conv-item:not(.active)");
    await visible(".ai-message-assistant");
    await page.waitForFunction(async () =>
      Boolean((await navigator.serviceWorker.getRegistration())?.active),
    );
    await page.context().setOffline(true);
    await page.reload();
    await visible("#aiInput");
    await page.context().setOffline(false);
    console.log("PASS mobile menu, PWA chat, mobile history and offline app shell");
    for (const path of ["/", "/experience", "/amour-ai", "/amour-ai-dashboard.html", "/app/"]) {
      await goto(path);
      for (const width of [320, 360, 390, 540, 640, 760, 768, 820, 980, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 840 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        if (overflow) browserErrors.push(path + ": page overflow at " + width);
        if (path === "/experience") {
          for (const id of [
            "profil",
            "couple",
            "compatibilite",
            "messages",
            "jeux",
            "defis",
            "journal",
            "securite",
            "premium",
          ]) {
            await page.evaluate((id) => {
              location.hash = id;
            }, id);
            await visible("#" + id);
            if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
              browserErrors.push(id + ": overflow at " + width);
          }
        }
      }
    }
    assert.deepEqual(browserErrors, []);
    console.log("PASS 13 widths across five routes and nine sections, no page or resource errors.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.log(browserErrors);
  console.error(error);
  process.exitCode = 1;
});

window.Relais = function(code, role, recu) {
  const URLS = window.BROKERS || ["wss://public:public@public.cloud.shiftr.io", "wss://mqtt.eclipseprojects.io:443/mqtt", "wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://test.mosquitto.org:8081/mqtt"];
  const moi = role == "tele" ? "t" : "p", lui = moi == "t" ? "p" : "t", E = new TextEncoder(), D = new TextDecoder(), sid = Math.random().toString(36).slice(2, 10), cl = [], vus = /* @__PURE__ */ new Set(), der = {};
  let n = 0, cle = null, base = "", fini = false, file = Promise.resolve();
  const pret = (async () => {
    const b = await crypto.subtle.importKey("raw", E.encode(code), "PBKDF2", false, ["deriveBits"]), r = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: E.encode("ce-soir-on-joue/tele/1"), iterations: 2e5 }, b, 384));
    base = "grelot/tele/" + Array.from(r.slice(0, 16), (x) => x.toString(16).padStart(2, "0")).join("") + "/";
    cle = await crypto.subtle.importKey("raw", r.slice(16), "AES-GCM", false, ["encrypt", "decrypt"]);
    if (fini) return;
    for (const u of URLS) try {
      const m = mqtt.connect(u, { clientId: "cs_" + sid + Math.random().toString(36).slice(2, 6), reconnectPeriod: 1500, connectTimeout: 8e3, keepalive: 20, clean: true });
      cl.push(m);
      m.on("error", () => {
      });
      m.on("connect", () => m.subscribe(base + moi, () => {
        if (o.onligne) o.onligne();
      }));
      m.on("message", async (t, d) => {
        try {
          if (d.length > 2e5) return;
          const x = JSON.parse(D.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12) }, cle, d.slice(12)))), k = x.s + ":" + x.n;
          if (x.r != lui || vus.has(k)) return;
          vus.add(k);
          if (vus.size > 600) vus.delete(vus.values().next().value);
          if (x.m.vue || x.m.b) {
            if (der[x.s] > x.n) return;
            der[x.s] = x.n;
          }
          recu(x.m, x.s);
        } catch (e) {
        }
      });
    } catch (e) {
    }
  })();
  const o = {
    sid,
    enLigne: () => cl.some((m) => m.connected),
    envoie(m) {
      const s = JSON.stringify({ r: moi, s: sid, n: ++n, m });
      return file = file.then(async () => {
        await pret;
        const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, E.encode(s))), p = new Uint8Array(12 + c.length);
        p.set(iv);
        p.set(c, 12);
        for (const q of cl) if (q.connected) q.publish(base + lui, window.mqttBuf ? window.mqttBuf(p) : p);
      }).catch(() => {
      });
    },
    fin() {
      fini = true;
      setTimeout(() => cl.forEach((m) => m.end(true)), 500);
    }
  };
  return o;
};

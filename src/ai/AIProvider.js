export class AIProvider {
  async generateText(_params) {
    throw new Error("Not implemented");
  }

  async streamText(params, onToken) {
    const result = await this.generateText(params);
    if (result?.text && typeof onToken === "function") {
      onToken(result.text);
    }
    return result;
  }

  async moderateContent(_text) {
    return { allowed: true };
  }
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("TIMEOUT")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

export { withTimeout };

// Temps restant avant l'échéance globale de la requête (deadline en ms
// depuis l'epoch), plafonné par le délai propre du fournisseur.
export function remainingMs(deadline, ownTimeoutMs) {
  const own = Number(ownTimeoutMs) > 0 ? Number(ownTimeoutMs) : 30000;
  if (!Number(deadline)) return own;
  return Math.max(0, Math.min(own, Number(deadline) - Date.now()));
}

// fetch avec délai : la connexion est vraiment coupée à l'échéance, ce qui
// libère la fonction serveur au lieu de laisser la requête pendante.
export async function timedFetch(url, options, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, ms));
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("TIMEOUT");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

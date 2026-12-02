const api = "https://api.github.com";
const contents = "/repos/GabrielSpina/following-app-dados/contents/estudos.json";
const branch = "main";

export async function connect(token) {
  const response = await fetch(api + contents + "?ref=" + branch, {
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + token
    }
  });
  if (!response.ok) {
    const message = {
      401: "Token inválido ou expirado.",
      403: "O token não tem a permissão necessária ou o GitHub limitou as chamadas.",
      404: "Confira se o token tem acesso ao repositório privado de estudos."
    }[response.status] ?? "O GitHub retornou um erro. Tente novamente.";
    throw Object.assign(new Error(message), { status: response.status });
  }
  const file = await response.json();
  const bytes = Uint8Array.from(atob(file.content), character => character.charCodeAt(0));
  const state = JSON.parse(new TextDecoder().decode(bytes));
  if (state.version !== 1 || !Array.isArray(state.profiles)) {
    throw new Error("Formato de dados incompatível.");
  }
  return state;
}

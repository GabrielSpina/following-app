import { connect } from "./github.mjs";
import { summarize } from "./metrics.mjs";

const find = selector => document.querySelector(selector);
const login = find("#login");
const logout = find("#logout");
const dashboard = find("#dashboard");
const status = find("#status");
const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });
let client;
let state;
let selected;
let account;
let busy = false;

function showStatus(message, error = false) {
  status.textContent = message;
  status.dataset.error = error;
}

function setBusy(value) {
  busy = value;
  logout.disabled = value;
  for (const button of document.querySelectorAll("form button, #profiles button")) {
    button.disabled = value;
  }
}

async function save(change) {
  setBusy(true);
  showStatus("Salvando no GitHub…");
  try {
    state = await client.update(current => {
      const profile = current.profiles.find(item => item.id === selected);
      if (profile?.github?.toLowerCase() !== account) {
        throw new Error("Este perfil pertence a outra conta.");
      }
      return change(profile);
    });
    render();
    showStatus("Registro salvo.");
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    setBusy(false);
  }
}

function renderCourse(course, editable) {
  const card = find("#course").content.firstElementChild.cloneNode(true);
  const field = selector => card.querySelector(selector);
  const metrics = summarize(course);
  field("h3").textContent = course.title;
  field(".progress-heading strong").textContent = metrics.progress + "%";
  field("progress").value = metrics.progress;
  field("progress").setAttribute("aria-label", "Progresso de " + course.title);
  field(".progress-note").textContent = `${metrics.studied.size} de ${course.total} aulas ou etapas estudadas`;
  field(".complete").textContent = `${metrics.completed.size} / ${course.total}`;
  field(".time").textContent = metrics.average === null ? "—" : number.format(metrics.average) + " min";
  if (metrics.estimatedTime) field(".time + small").textContent += " · inclui estimativas";
  field(".score").textContent = metrics.score === null ? "—" : number.format(metrics.score) + "%";
  field(".score-note").textContent = metrics.graded ? `${metrics.graded} exercício(s) com nota` : "Sem exercícios avaliados";
  const next = course.next;
  const reminders = [];
  if (next && !metrics.completed.has(next.lesson)) reminders.push(next.text);
  const pending = (course.baseline?.pending ?? []).filter(lesson => !metrics.completed.has(lesson));
  if (pending.length) reminders.push("Exercício pendente · Aula " + pending.join(", ") + ".");
  field(".next").textContent = reminders.join(" ");
  if (course.schedule?.length) {
    field(".schedule").hidden = false;
    for (const step of course.schedule) {
      const item = document.createElement("li");
      const state = metrics.completed.has(step.lesson) ? "Concluída" :
        metrics.studied.has(step.lesson) ? "Estudada" : "Pendente";
      item.value = step.lesson;
      item.textContent = step.title + " · " + state;
      field(".schedule ol").append(item);
    }
  }
  if (course.entries.length) {
    field(".history").hidden = false;
    const entries = [...course.entries].sort((a, b) => b.date.localeCompare(a.date));
    for (const entry of entries) {
      const item = document.createElement("li");
      const parts = [entry.date.split("-").reverse().join("/"), entry.title ?? "Aula ou etapa " + entry.lesson];
      if (entry.minutes) parts.push(entry.minutes + " min" + (entry.estimated ? " estimados" : ""));
      if (entry.progress) parts.push(entry.progress === "complete" ? "concluída" : "estudada");
      if (entry.grade) parts.push(`${entry.grade.earned}/${entry.grade.possible} pontos`);
      item.textContent = parts.join(" · ");
      field(".history ul").append(item);
    }
  }

  field(".new-entry").hidden = !editable;
  const form = field("form");
  form.elements.date.value = date.format(new Date());
  form.elements.date.max = form.elements.date.value;
  form.elements.lesson.max = course.total;
  let pendingEntry;
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(form);
    const entry = {
      date: data.get("date"), lesson: Number(data.get("lesson")),
      minutes: Number(data.get("minutes")) || null, progress: data.get("progress") || null
    };
    const earned = data.get("earned");
    const possible = data.get("possible");
    if (earned !== "" || possible !== "") {
      if (earned === "" || possible === "" || Number(earned) > Number(possible)) {
        showStatus("Preencha os dois campos de nota. Os pontos obtidos devem caber no total.", true);
        return;
      }
      entry.grade = { earned: Number(earned), possible: Number(possible) };
    }
    if (!entry.minutes && !entry.progress && !entry.grade) {
      showStatus("Informe o tempo, o status ou o resultado do exercício.", true);
      return;
    }
    const key = JSON.stringify(entry);
    if (pendingEntry?.key !== key) pendingEntry = { key, id: crypto.randomUUID() };
    entry.id = pendingEntry.id;
    save(profile => {
      const target = profile.courses.find(item => item.id === course.id);
      if (!target || entry.lesson > target.total) throw new Error("A trilha mudou. Reabra o painel.");
      if (target.entries.some(item => item.id === entry.id)) return false;
      target.entries.push(entry);
      return true;
    });
  });
  return card;
}

function render() {
  const tabs = find("#profiles");
  const courses = find("#courses");
  tabs.replaceChildren();
  courses.replaceChildren();
  for (const profile of state.profiles) {
    const button = document.createElement("button");
    button.textContent = profile.name;
    button.setAttribute("aria-pressed", String(profile.id === selected));
    button.addEventListener("click", () => {
      selected = profile.id;
      showStatus("");
      render();
      [...tabs.children].find(item => item.getAttribute("aria-pressed") === "true")?.focus();
    });
    tabs.append(button);
  }
  const profile = state.profiles.find(item => item.id === selected);
  const editable = profile.github?.toLowerCase() === account;
  const heading = document.createElement("h2");
  heading.textContent = "Trilhas de " + profile.name;
  courses.append(heading);
  if (!profile.courses.length) {
    const empty = document.createElement("p");
    empty.textContent = "Nenhuma trilha cadastrada.";
    courses.append(empty);
  }
  for (const course of profile.courses) courses.append(renderCourse(course, editable));
  if (!editable) return;
  const add = find("#new-course").content.firstElementChild.cloneNode(true);
  let pendingCourse;
  add.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.target);
    const title = data.get("title").trim();
    const total = Number(data.get("total"));
    if (!title) {
      showStatus("Informe o nome da trilha.", true);
      return;
    }
    if (pendingCourse?.title !== title || pendingCourse.total !== total) {
      pendingCourse = { id: crypto.randomUUID(), title, total, entries: [] };
    }
    save(current => {
      if (current.courses.some(item => item.id === pendingCourse.id)) return false;
      current.courses.push(pendingCourse);
      return true;
    });
  });
  courses.append(add);
}

login.addEventListener("submit", async event => {
  event.preventDefault();
  if (busy) return;
  const token = login.elements.token.value.trim();
  if (!token) return;
  login.reset();
  setBusy(true);
  showStatus("Conectando ao GitHub…");
  try {
    const connection = connect(token);
    const [data, user] = await Promise.all([connection.read(), connection.user()]);
    account = user.login.toLowerCase();
    state = data.state;
    selected = (state.profiles.find(item => item.github?.toLowerCase() === account) ?? state.profiles[0]).id;
    client = connection;
    render();
    login.hidden = true;
    logout.hidden = false;
    dashboard.hidden = false;
    showStatus("");
    find("#profiles button[aria-pressed=true]").focus();
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    setBusy(false);
  }
});

logout.addEventListener("click", () => {
  client = state = selected = account = null;
  find("#profiles").replaceChildren();
  find("#courses").replaceChildren();
  dashboard.hidden = true;
  logout.hidden = true;
  login.hidden = false;
  showStatus("");
  login.elements.token.focus();
});

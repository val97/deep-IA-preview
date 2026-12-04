/* DEEP IA · English names for the questions (1 Dec 2026), for en.html only. The questions live in parcours.js (French);
   this file gives them English titles on this page, without changing what is saved (the ids stay the same).
   Every line is a draft translation of the French in parcours.js. Loaded after parcours.js, before choisir-en.js. */
{ const EN = {
    fondements: { title: "What are the foundations of AI?", short: "The foundations",
      obj: ["The three foundations of AI: the machine, algorithms, and learning from data.", "The main stages of its history."] },
    generative: { title: "How does generative AI work?", short: "Generative AI",
      obj: ["How a generative AI produces its answers.", "Why it can “hallucinate”."] },
    quand: { title: "When do we use AI?", short: "When to use it",
      obj: ["Which tasks to give to AI… and which not to.", "Staying in charge: check, adapt, decide."] },
    donnees: { title: "What is data?", short: "Data",
      obj: ["Where the data that feeds an AI comes from.", "Biases in data and their consequences."] },
    concevons: { title: "How do we design AI?", short: "Designing AI" },
    responsabilites: { title: "What are our responsibilities?", short: "Our responsibilities" },
    cout: { title: "What does AI cost?", short: "The cost of AI" },
    humains: { title: "How do humans and machines interact?", short: "Humans and machines" } };
  DEEP.Q.forEach(q => Object.assign(q, EN[q.id] || {})); }

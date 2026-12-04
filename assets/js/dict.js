/* TweetaX · Diccionario de palabras y expresiones.
   Una sola estructura para todo el curso, filtrada por unidad. Cada entrada: definición en inglés,
   ejemplo de uso y significado en español (oculto hasta que el estudiante lo pida).
   unit: unidad donde se aprende la palabra. Solo se muestran las de unidades ya abiertas. */
window.DICT = {
  words: [
    { w: "accountant", pos: "noun", def: "A person who checks a company's money.", ex: "Ana is an accountant.", es: "contador(a)", unit: 1 },
    { w: "analyst", pos: "noun", def: "A person who studies information.", ex: "Daniel is a marketing analyst.", es: "analista", unit: 1 },
    { w: "assistant", pos: "noun", def: "A person who helps another person with the work.", ex: "She's an assistant.", es: "asistente", unit: 1 },
    { w: "company", pos: "noun", def: "A business where people work.", ex: "Solara Logistics is a company in Cartagena.", es: "empresa / compañía", unit: 1 },
    { w: "coordinator", pos: "noun", def: "A person who organizes people and tasks.", ex: "Sam is the operations coordinator.", es: "coordinador(a)", unit: 1 },
    { w: "coworker", pos: "noun", def: "A person who works with you.", ex: "He's my coworker.", es: "compañero(a) de trabajo", unit: 1 },
    { w: "Customer Service", pos: "noun", def: "The team that helps customers.", ex: "She's in Customer Service.", es: "Servicio al cliente", unit: 1 },
    { w: "department", pos: "noun", def: "A part of a company.", ex: "Which department are you in?", es: "departamento / área", unit: 1 },
    { w: "desk", pos: "noun", def: "A table where you work in an office.", ex: "My desk is next to your desk.", es: "escritorio", unit: 1 },
    { w: "email", pos: "noun", def: "A message that you send with a computer or a phone.", ex: "Maya writes an email to the new employee.", es: "correo electrónico", unit: 1 },
    { w: "engineer", pos: "noun", def: "A person who designs and builds things.", ex: "He's an engineer.", es: "ingeniero(a)", unit: 1 },
    { w: "Finance", pos: "noun", def: "The team that takes care of the company's money.", ex: "Ana is in Finance.", es: "Finanzas", unit: 1 },
    { w: "Human Resources (HR)", pos: "noun", def: "The team that hires and helps employees.", ex: "I'm in Human Resources.", es: "Recursos Humanos", unit: 1 },
    { w: "Information Technology (IT)", pos: "noun", def: "The team that takes care of computers and systems.", ex: "I'm in IT.", es: "Tecnología de la información / sistemas", unit: 1 },
    { w: "intern", pos: "noun", def: "A person who works and learns in a company for a short time.", ex: "I'm an intern.", es: "practicante", unit: 1 },
    { w: "introduce", pos: "verb", def: "To say who a person is to another person.", ex: "Please introduce yourself in the team chat.", es: "presentar(se)", unit: 1 },
    { w: "manager", pos: "noun", def: "A person who leads a team.", ex: "Maya is the HR manager.", es: "gerente / jefe(a)", unit: 1 },
    { w: "Marketing", pos: "noun", def: "The team that promotes the company's products.", ex: "Daniel is in Marketing.", es: "Mercadeo / mercadotecnia", unit: 1 },
    { w: "office", pos: "noun", def: "A place where people work.", ex: "My office is on the third floor.", es: "oficina", unit: 1 },
    { w: "Operations", pos: "noun", def: "The team that organizes the work and the shipments.", ex: "Sam is in Operations.", es: "Operaciones", unit: 1 },
    { w: "Sales", pos: "noun", def: "The team that sells products.", ex: "Lucía is in Sales.", es: "Ventas", unit: 1 },
    { w: "sales representative", pos: "noun", def: "A person who sells products to customers.", ex: "Lucía is a sales representative.", es: "representante de ventas", unit: 1 },
    { w: "team", pos: "noun", def: "A group of people who work together.", ex: "Welcome to the team!", es: "equipo", unit: 1 },
    { w: "voice note", pos: "noun", def: "A short audio message.", ex: "Sam sends a voice note in the team chat.", es: "nota de voz", unit: 1 },
    { w: "welcome", pos: "verb / interjection", def: "A friendly word when someone arrives.", ex: "Welcome to Solara Logistics!", es: "bienvenido(a)", unit: 1 },
    { w: "Good morning!", pos: "expression", def: "A greeting before 12:00 p.m.", ex: "Good morning, everyone!", es: "¡Buenos días!", unit: 1 },
    { w: "Nice to meet you.", pos: "expression", def: "We say it when we meet a person for the first time.", ex: "Nice to meet you, Alex. — Nice to meet you, too.", es: "Mucho gusto.", unit: 1 },
    { w: "See you later!", pos: "expression", def: "A friendly goodbye.", ex: "Thanks, Sam. See you later!", es: "¡Hasta luego!", unit: 1 },
    { w: "What do you do?", pos: "expression", def: "A question to ask about someone's job.", ex: "Hi! What do you do? — I'm an accountant.", es: "¿A qué te dedicas?", unit: 1 },
    { w: "Where are you from?", pos: "expression", def: "A question to ask about someone's city or country.", ex: "Where are you from? — I'm from Cartagena.", es: "¿De dónde eres?", unit: 1 }
  ],
  /* Work Lingo: abreviaciones y lenguaje del día a día en el trabajo. reg = dónde se puede usar. */
  lingo: [
    { w: "ASAP", full: "as soon as possible", def: "Very soon; as fast as you can.", ex: "Please send me the report ASAP.", es: "lo antes posible", reg: "work" },
    { w: "BRB", full: "be right back", def: "I'm leaving the chat for a short time.", ex: "BRB, I'm taking a call.", es: "ya vuelvo", reg: "chat" },
    { w: "LOL", full: "laughing out loud", def: "Something is funny.", ex: "That meme is great, LOL!", es: "me río mucho / jajaja", reg: "chat" },
    { w: "FYI", full: "for your information", def: "A note to give someone information.", ex: "FYI, the meeting is at 10:00.", es: "para tu información", reg: "work" },
    { w: "ETA", full: "estimated time of arrival", def: "The time when something or someone will arrive.", ex: "What's the ETA of the shipment?", es: "hora estimada de llegada", reg: "work" },
    { w: "EOD", full: "end of day", def: "The end of the work day.", ex: "I need your answer by EOD.", es: "al final del día", reg: "work" },
    { w: "BTW", full: "by the way", def: "A way to add another idea.", ex: "BTW, Sam is in Operations.", es: "por cierto", reg: "chat" },
    { w: "SFW", full: "safe for work", def: "Content that is appropriate at work.", ex: "Please share only SFW images in the team chat.", es: "apto para el trabajo", reg: "chat" },
    { w: "OK / okay", full: "", def: "Yes, fine, I understand.", ex: "OK, see you at 9:00.", es: "vale / de acuerdo", reg: "work" },
    { w: "thx", full: "thanks", def: "A short way to write thanks.", ex: "thx for your help!", es: "gracias", reg: "chat" },
    { w: "No worries", full: "", def: "It's not a problem.", ex: "Sorry I'm late. — No worries!", es: "no te preocupes", reg: "work" },
    { w: "Heads up", full: "", def: "A short warning or useful news.", ex: "Heads up: the meeting is at 3:00 now.", es: "aviso / ojo con esto", reg: "work" },
    { w: "Catch you later", full: "", def: "A friendly goodbye between coworkers.", ex: "Bye, Sam. Catch you later!", es: "nos vemos luego", reg: "chat" }
  ],
  regLabels: { work: "OK at work", chat: "Team chat only" }
};

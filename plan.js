'use strict';

const workSet = (subject, extra) => ({
    subject,
    task: 'The work that was set, or the lesson itself',
    minutes: 20,
    firstAction: extra,
    finishLine: 'Everything set, finished, or a real twenty minutes into the lesson if nothing was set.',
    why: 'Twenty minutes on the subject, whichever case you are in. You do not have to work out which one it is first.',
});

const retrieve = (subject) => ({
    subject: 'Retrieval',
    task: 'Close it and reproduce it',
    minutes: 20,
    firstAction: 'Close everything. Blank page. Write or say everything you remember from the twenty minutes you just did.',
    finishLine: 'What you remember, written down, then the book open to check what you missed.',
    why: `This is the part that makes ${subject} stick, and it needs no homework to exist.`,
});

const days = [
    {
        weekday: 6,
        name: 'Saturday',
        forLesson: "For Sunday's ICT lesson",
        dayLessons: 'History 6:00, English 8:00',
        sprints: [
            workSet('ICT', 'Open GV Academy at the unit you are on. If the teacher set work, start there. If not, start at the top of the unit.'),
            retrieve('ICT'),
        ],
    },
    {
        weekday: 0,
        name: 'Sunday',
        forLesson: "For Monday's Arabic lesson",
        dayLessons: 'ICT 6:00',
        sprints: [
            workSet('Arabic', 'Open what the teacher set. If there was nothing, open the lesson: the chapter, the unit, or the notes they sent in the group.'),
            retrieve('Arabic'),
        ],
    },
    {
        weekday: 1,
        name: 'Monday',
        forLesson: "For Tuesday's History and English lessons",
        dayLessons: 'Arabic 3:30 and 9:30',
        sprints: [
            workSet('History, then English', 'History first: open what was set, or the History lesson if nothing was. English gets whatever time is left.'),
            retrieve('both'),
        ],
    },
    {
        weekday: 2,
        name: 'Tuesday',
        forLesson: "For Wednesday's ICT lesson",
        dayLessons: 'History 6:00, English 8:00',
        sprints: [
            workSet('ICT', 'Open GV Academy at the unit you are on. If the teacher set work, start there. If not, start at the top of the unit.'),
            retrieve('ICT'),
        ],
    },
    {
        weekday: 3,
        name: 'Wednesday',
        forLesson: "For Thursday's Arabic lesson",
        dayLessons: 'ICT 6:00',
        sprints: [
            workSet('Arabic', 'Open what the teacher set. If there was nothing, open the lesson: the chapter, the unit, or the notes they sent in the group.'),
            retrieve('Arabic'),
        ],
    },
    {
        weekday: 5,
        name: 'Friday',
        forLesson: "For Saturday's History and English lessons",
        dayLessons: 'Nothing scheduled',
        sprints: [
            workSet('History, then English', 'History first: open what was set, or the History lesson if nothing was. English gets whatever time is left.'),
            retrieve('both'),
        ],
    },
];

const thursday = {
    weekday: 4,
    name: 'Thursday',
    forLesson: 'Nothing',
    dayLessons: 'Arabic 3:30 and 9:30',
    sprints: [],
    free: 'Thursday is empty on purpose. Two lessons and nothing else. It is what makes the other six days believable.',
};

function dayFor(weekday) {
    return days.find((d) => d.weekday === weekday) ?? thursday;
}



const methods = [
    {
        name: 'Blurting',
        what: 'Close the book, take a blank page, and write everything you remember about the lesson. Not neat, not ordered. When you run out, open the book and check in a different colour. The gaps you find are the only part worth studying.',
        firstMove: 'Blank page. Write the last lesson title at the top. Start with the first thing you remember.',
        where: 'Every retrieval sprint. Blurting is what sprint two is, in one go.',
    },
    {
        name: 'Questions from memory',
        what: 'Turn the lesson into questions, then answer them with the book shut. Reading the page again feels like studying and is not. Answering a question from memory is.',
        firstMove: 'Write five questions about the lesson. Cover the book and answer question one out loud.',
        where: 'Every sprint two. It is exactly what sprint two is.',
    },
    {
        name: 'MCQ under time',
        what: 'History is where the marks went, and they went on the multiple choice. So practise the format, not the topic: ten questions, eight minutes, no going back. Then mark them and write why each wrong one was wrong.',
        firstMove: 'Take ten questions from the unit. Set eight minutes. Answer all ten before you check any.',
        where: 'The week before any History exam, instead of rereading.',
    },
    {
        name: 'The same thing three times',
        what: 'Something you meet once is gone in two days. Something you meet on day one, day three and day seven stays. That is why the second sprint repeats last time instead of moving on.',
        firstMove: 'Write the three things you got wrong on a card. Do them again at the next sprint for that subject.',
        where: 'Every retrieval sprint. What you missed goes on the card and comes back next week.',
    },
    {
        name: 'Say it out loud',
        what: 'Explain the thing to an empty room in one minute, as if the person has never seen it. The moment you hear yourself say "and then, um", you have found the hole.',
        firstMove: 'Stand up. Say the rule or the event out loud, from the start, without notes.',
        where: 'The 30 minutes before a lesson, when Instinct pings you.',
    },
];


window.PLAN = { days, thursday, methods, dayFor };

export const CONGRATULATIONS = [
  "Good work. Every unit saved brings you closer to your goal.",
  "Discipline wins. Today's effort moved the mission forward.",
  "Progress recorded. Stay consistent.",
  "You showed up and delivered. That's how goals are built.",
  "Another step secured. Keep stacking results.",
  "Momentum is growing. Don't break the chain.",
  "You honored your commitment today.",
  "Small wins become big outcomes. Keep going.",
  "You're building the future you deserve.",
  "Execution completed. Repeat tomorrow.",
  "This is what responsibility looks like.",
  "You're earning your long-term vision, one day at a time.",
  "Consistency beats talent. Stay locked in.",
  "Today you acted like someone with a deadline.",
  "Keep this pace and your deadline will respect you."
];

export const MOTIVATIONAL = [
  "No progress today. Tomorrow must be different.",
  "Your deadline doesn't move. Your effort must.",
  "One lost day increases the pressure.",
  "Time passed. The goal didn't move.",
  "Today was a miss. Tomorrow is not optional.",
  "Your deadline is getting closer whether you work or not.",
  "Every zero makes the daily target heavier.",
  "Comfort today creates stress tomorrow.",
  "The future you want is built on days like this.",
  "You can't afford many days like today.",
  "Discipline is doing the work when motivation is gone.",
  "Results respect consistency, not intention.",
  "If you don't push, the deadline will.",
  "No one is coming to fix your timeline.",
  "This goal requires action, not excuses."
];

export const REMINDERS = [
  "New day. New chance to move the total.",
  "Today's target matters. Don't delay action.",
  "Earn first. Relax later.",
  "One productive day changes the average.",
  "Start early. Pressure comes at night."
];

export const getRandomMessage = (type: 'congrats' | 'motivational' | 'reminder') => {
  const list = type === 'congrats' ? CONGRATULATIONS : type === 'motivational' ? MOTIVATIONAL : REMINDERS;
  return list[Math.floor(Math.random() * list.length)];
};

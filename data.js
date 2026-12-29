// ===== Plate Pug data (2026-12-29): meal plan recipes, workouts, challenges, awards, diets.
// Recipe macros are per serving: kcal, carbs (c), fat (f), protein (p), fiber (fib), sugar (sug) in grams.
const DIETS = { balanced: ['Balanced', .50, .30, .20], protein: ['High protein', .40, .30, .30], lowcarb: ['Low carb', .25, .45, .30],
  keto: ['Keto', .06, .70, .24], veggie: ['Vegetarian', .55, .27, .18] };   // [name, carbs %, fat %, protein %] of calories
// activity levels = the 4 physical activity categories of the 2023 National Academies energy equations
const ACTIVITY = { low: ['Inactive', 'mostly sitting: school or desk, little exercise'], light: ['Low active', 'about 30 to 60 min of walking or play a day'],
  moderate: ['Active', 'about 1 to 2 hours of activity or sport a day'], very: ['Very active', 'hard training or a very physical job most days'] };
// Estimated Energy Requirement (kcal/day), National Academies 2023 (as published by Health Canada). h = height cm, w = weight kg.
// [constant, age, height, weight] for inactive / low active / active / very active.
const EER = {
  boy: [[-447.51, 3.68, 13.01, 13.15], [19.12, 3.68, 8.62, 20.28], [-388.19, 3.68, 12.66, 20.46], [-671.75, 3.68, 15.38, 23.25]],
  girl: [[55.59, -22.25, 8.43, 17.07], [-297.54, -22.25, 12.77, 14.73], [-189.55, -22.25, 11.74, 18.34], [-709.59, -22.25, 18.22, 14.25]],
  man: [[753.07, -10.83, 6.50, 14.10], [581.47, -10.83, 8.30, 14.94], [1004.82, -10.83, 6.52, 15.91], [-517.88, -10.83, 15.61, 19.11]],
  woman: [[584.90, -7.01, 5.72, 11.71], [575.77, -7.01, 6.60, 12.14], [710.25, -7.01, 6.54, 12.34], [511.83, -7.01, 9.07, 12.56]],
};
// energy for growing (kcal/day added for children), by sex + age band
const GROW = (male, age) => age >= 19 ? 0 : age < 4 ? (male ? 20 : 15) : age < 9 ? 15 : age < 14 ? (male ? 25 : 30) : 20;
// typical (CDC 50th percentile, approximate) height cm + weight kg by age, for people who don't know theirs
const TYPICAL = { male: { 8: [128, 25.6], 9: [133, 28.6], 10: [138, 32], 11: [143, 35.6], 12: [149, 40], 13: [156, 45], 14: [164, 50.8], 15: [170, 56], 16: [173, 60.8], 17: [175, 64.6], 18: [176, 67], 19: [176, 72] },
  female: { 8: [127, 25.6], 9: [133, 28.5], 10: [138, 32.5], 11: [144, 37], 12: [151, 41.5], 13: [157, 45.8], 14: [160, 49.4], 15: [162, 52], 16: [162, 53.5], 17: [163, 54.4], 18: [163, 56], 19: [162, 62] } };

const RECIPES = [
  { n: 'Ham & avocado breakfast roll-up', em: '🌯', slot: 'breakfast', min: 15, kcal: 600, c: 42, f: 34, p: 32, fib: 9, sug: 4, diets: ['balanced', 'protein', 'lowcarb'],
    ing: ['1 large tortilla', '3 slices ham', '½ avocado', '1 egg, scrambled', 'handful of spinach'], steps: ['Scramble the egg.', 'Spread avocado on the tortilla.', 'Add ham, egg and spinach, then roll it up tight.'] },
  { n: 'Greek yogurt berry bowl', em: '🫐', slot: 'breakfast', min: 5, kcal: 380, c: 44, f: 10, p: 26, fib: 7, sug: 26, diets: ['balanced', 'protein', 'veggie'],
    ing: ['200 g Greek yogurt', '100 g mixed berries', '30 g granola', '1 tsp honey'], steps: ['Spoon yogurt into a bowl.', 'Top with berries and granola.', 'Drizzle with honey.'] },
  { n: 'Veggie omelette', em: '🍳', slot: 'breakfast', min: 10, kcal: 340, c: 8, f: 24, p: 24, fib: 3, sug: 4, diets: ['balanced', 'protein', 'lowcarb', 'keto', 'veggie'],
    ing: ['3 eggs', '¼ pepper, diced', 'handful of spinach', '20 g cheddar'], steps: ['Whisk the eggs.', 'Cook the veg for 2 minutes.', 'Pour in the eggs, add cheese, fold.'] },
  { n: 'Peanut butter banana oats', em: '🥣', slot: 'breakfast', min: 8, kcal: 450, c: 62, f: 16, p: 16, fib: 8, sug: 18, diets: ['balanced', 'veggie'],
    ing: ['50 g rolled oats', '250 ml milk', '1 banana', '1 tbsp peanut butter'], steps: ['Simmer oats in milk for 5 minutes.', 'Slice the banana on top.', 'Add peanut butter.'] },
  { n: 'Chicken thigh quinoa bowl', em: '🥗', slot: 'lunch', min: 35, kcal: 562, c: 48, f: 20, p: 42, fib: 7, sug: 5, diets: ['balanced', 'protein'],
    ing: ['150 g chicken thigh', '60 g quinoa (dry)', 'cherry tomatoes', 'cucumber', 'lemon + olive oil'], steps: ['Cook quinoa for 15 minutes.', 'Season and pan-fry the chicken, 6 minutes a side.', 'Slice and serve over quinoa with the veg.'] },
  { n: 'Spicy tuna rice bowl', em: '🍣', slot: 'lunch', min: 25, kcal: 640, c: 78, f: 18, p: 38, fib: 5, sug: 6, diets: ['balanced', 'protein'],
    ing: ['1 can tuna', '150 g cooked rice', '1 tbsp sriracha mayo', 'cucumber', 'edamame'], steps: ['Mix tuna with sriracha mayo.', 'Spoon over rice.', 'Top with cucumber and edamame.'] },
  { n: 'Lentil & veggie soup', em: '🍲', slot: 'lunch', min: 30, kcal: 420, c: 62, f: 8, p: 22, fib: 16, sug: 9, diets: ['balanced', 'veggie'],
    ing: ['80 g red lentils', '1 carrot', '1 onion', '1 can chopped tomatoes', 'stock'], steps: ['Soften onion and carrot.', 'Add lentils, tomatoes and stock.', 'Simmer 20 minutes and blend half.'] },
  { n: 'Turkey lettuce wraps', em: '🥬', slot: 'lunch', min: 15, kcal: 360, c: 10, f: 18, p: 38, fib: 4, sug: 5, diets: ['protein', 'lowcarb', 'keto'],
    ing: ['150 g turkey mince', 'little gem lettuce', 'soy sauce', 'garlic + ginger', 'spring onion'], steps: ['Brown the turkey with garlic and ginger.', 'Add soy sauce.', 'Spoon into lettuce cups.'] },
  { n: 'Salmon, sweet potato & greens', em: '🐟', slot: 'dinner', min: 30, kcal: 610, c: 46, f: 26, p: 40, fib: 8, sug: 10, diets: ['balanced', 'protein'],
    ing: ['150 g salmon fillet', '1 sweet potato', 'broccoli', 'olive oil'], steps: ['Roast sweet potato wedges for 25 minutes.', 'Add salmon for the last 12 minutes.', 'Steam the broccoli.'] },
  { n: 'Steak & roasted veg', em: '🥩', slot: 'dinner', min: 30, kcal: 580, c: 16, f: 34, p: 50, fib: 6, sug: 8, diets: ['protein', 'lowcarb', 'keto'],
    ing: ['180 g sirloin', 'courgette', 'pepper', 'red onion', 'olive oil'], steps: ['Roast the veg for 20 minutes.', 'Sear the steak 3 minutes a side.', 'Rest 5 minutes and slice.'] },
  { n: 'Chickpea curry with rice', em: '🍛', slot: 'dinner', min: 30, kcal: 620, c: 92, f: 16, p: 20, fib: 14, sug: 10, diets: ['balanced', 'veggie'],
    ing: ['1 can chickpeas', '½ can coconut milk', 'curry paste', 'spinach', '150 g cooked rice'], steps: ['Fry curry paste for 1 minute.', 'Add chickpeas and coconut milk, simmer 15 minutes.', 'Stir in spinach and serve with rice.'] },
  { n: 'Chicken pesto pasta', em: '🍝', slot: 'dinner', min: 20, kcal: 680, c: 74, f: 22, p: 44, fib: 6, sug: 4, diets: ['balanced', 'protein'],
    ing: ['80 g pasta', '120 g chicken breast', '1 tbsp pesto', 'cherry tomatoes'], steps: ['Boil the pasta.', 'Pan-fry the chicken and slice.', 'Toss with pesto and tomatoes.'] },
  { n: 'Cauliflower crust pizza', em: '🍕', slot: 'dinner', min: 35, kcal: 450, c: 14, f: 30, p: 30, fib: 5, sug: 6, diets: ['lowcarb', 'keto', 'veggie'],
    ing: ['300 g cauliflower rice', '1 egg', '60 g mozzarella', 'tomato sauce', 'basil'], steps: ['Mix cauliflower, egg and half the cheese; press flat.', 'Bake 15 minutes.', 'Add sauce and cheese, bake 10 more.'] },
  { n: 'Pineapple chunks', em: '🍍', slot: 'snack', min: 2, kcal: 150, c: 38, f: 0, p: 2, fib: 4, sug: 30, diets: ['balanced', 'veggie'], ing: ['300 g pineapple'], steps: ['Cut into chunks.'] },
  { n: 'Mixed nuts & dried fruit', em: '🥜', slot: 'snack', min: 2, kcal: 151, c: 12, f: 10, p: 4, fib: 2, sug: 8, diets: ['balanced', 'veggie'], ing: ['15 g mixed nuts', '15 g raisins'], steps: ['Mix in a small bowl.'] },
  { n: 'Apple & peanut butter', em: '🍎', slot: 'snack', min: 3, kcal: 190, c: 25, f: 8, p: 4, fib: 5, sug: 19, diets: ['balanced', 'veggie'], ing: ['1 apple', '1 tbsp peanut butter'], steps: ['Slice the apple and dip.'] },
  { n: 'Cheese & cucumber bites', em: '🧀', slot: 'snack', min: 3, kcal: 160, c: 3, f: 12, p: 10, fib: 1, sug: 2, diets: ['lowcarb', 'keto', 'veggie', 'protein'], ing: ['40 g cheddar', '½ cucumber'], steps: ['Slice and stack.'] },
  { n: 'Protein shake', em: '🥤', slot: 'snack', min: 2, kcal: 220, c: 14, f: 4, p: 30, fib: 1, sug: 10, diets: ['protein', 'balanced', 'lowcarb'], ing: ['1 scoop protein powder', '250 ml milk'], steps: ['Shake together.'] },
];
// food photos for the meal plan (Gemini, img/food/<pic>.webp), in RECIPES order
RECIPES.forEach((r, i) => { r.pic = 'img/food/' + ['ham-avocado-roll', 'yogurt-berry', 'veggie-omelette', 'pb-banana-oats', 'chicken-quinoa', 'tuna-rice', 'lentil-soup', 'turkey-lettuce', 'salmon-sweet-potato', 'steak-veg', 'chickpea-curry', 'pesto-pasta', 'cauli-pizza', 'pineapple', 'nuts-fruit', 'apple-pb', 'cheese-cucumber', 'protein-shake'][i] + '.webp'; });
// workouts: MET values (calories = MET × kg × hours)
const WORKOUTS = [['Walking', 3.5, '🚶'], ['Running', 9.8, '🏃'], ['Cycling', 7.5, '🚴'], ['Swimming', 8, '🏊'], ['Gym / weights', 5, '🏋️'],
  ['Football', 7, '⚽'], ['Basketball', 6.5, '🏀'], ['Dancing', 5.5, '💃'], ['Yoga', 2.5, '🧘'], ['Tennis', 7.3, '🎾'], ['Skipping rope', 11, '🪢'], ['Hiking', 6, '🥾']];
// challenges: test(day stats or week stats) → [done, goal]
const DAILY = [
  { id: 'fresh', n: 'Start fresh', d: 'Log your first meal', ic: '☀️', coins: 20, t: (d) => [Math.min(1, d.meals), 1] },
  { id: 'steady', n: 'Stay consistent', d: 'Log meals 3 times', ic: '🍴', coins: 30, t: (d) => [Math.min(3, d.meals), 3] },
  { id: 'balance', n: 'Calorie balance', d: 'Reach 90% of your goal', ic: '⚡', coins: 30, t: (d) => [d.kcalPct >= .9 ? 1 : 0, 1] },
  { id: 'mindful', n: 'Eat mindfully', d: 'Score 70+ on 3 meals', ic: '🧠', coins: 40, t: (d) => [Math.min(3, d.good), 3] },
  { id: 'drink', n: 'Stay hydrated', d: 'Reach your water goal', ic: '💧', coins: 20, t: (d) => [d.waterPct >= 1 ? 1 : 0, 1] },
];
const WEEKLY = [   // 2026-12-29: the same weekly challenges as BitePal
  { id: 'streak5', n: 'Keep the streak', d: 'Stay active 5 days', ic: '🔥', coins: 100, t: (w) => [Math.min(5, w.logDays), 5] },
  { id: 'cal5', n: 'Calorie control', d: 'Hit your calorie goal 5 days', ic: '⚡', coins: 150, t: (w) => [Math.min(5, w.calDays), 5] },
  { id: 'water5', n: 'Hydration hero', d: 'Hit your water goal 5 days', ic: '💧', coins: 100, t: (w) => [Math.min(5, w.waterDays), 5] },
  { id: 'fast3', n: 'Fasting flow', d: 'Reach your fasting goal 3 times', ic: '🌙', coins: 100, t: (w) => [Math.min(3, w.fasts), 3] },
  { id: 'weigh', n: 'Track progress', d: 'Log your weight', ic: '⚖️', coins: 100, t: (w) => [Math.min(1, w.weighIns), 1] },
  { id: 'fiber4', n: 'Fiber focus', d: 'Keep optimal fiber 4 days', ic: '🌾', coins: 200, t: (w) => [Math.min(4, w.fiberDays), 4] },
];
// awards (the hexagons on the nutrition score card)
const AWARDS = [
  { id: 'first', n: 'First bite', d: 'Log your first meal', ic: '🍽️' },
  { id: 'score80', n: 'Clean plate', d: 'A day scoring 80+', ic: '🥦' },
  { id: 'streak7', n: 'Week streak', d: '7 days in a row', ic: '🔥' },
  { id: 'water7', n: 'Hydro hero', d: 'Water goal 7 times', ic: '💧' },
  { id: 'fiber', n: 'Fiber friend', d: 'Fiber goal 5 times', ic: '🌾' },
  { id: 'fast', n: 'Fast finisher', d: 'Finish a fast', ic: '🌙' },
  { id: 'weight', n: 'On the scale', d: 'Log weight 3 times', ic: '⚖️' },
  { id: 'diverse', n: 'Rainbow eater', d: '20 different foods', ic: '🌈' },
];
// food exclusions (Settings → Food exclusions): words that leave a recipe out of the meal plan
const EXCL = { meat: ['All meat', ['ham', 'chicken', 'beef', 'turkey', 'bacon', 'pork', 'sausage', 'steak', 'lamb', 'mince', 'salami', 'meatball', 'prosciutto', 'chorizo']],
  animal: ['Animal products', ['ham', 'chicken', 'beef', 'turkey', 'bacon', 'pork', 'sausage', 'steak', 'lamb', 'mince', 'salami', 'salmon', 'tuna', 'cod', 'fish', 'shrimp', 'prawn', 'egg', 'milk', 'cheese', 'yogurt', 'yoghurt', 'butter', 'cream', 'feta', 'parmesan', 'mozzarella', 'honey', 'ricotta', 'goat']],
  citrus: ['Citrus fruits', ['orange', 'lemon', 'lime', 'grapefruit', 'mandarin', 'clementine']], dairy: ['Dairy', ['milk', 'cheese', 'yogurt', 'yoghurt', 'butter', 'cream', 'feta', 'parmesan', 'mozzarella', 'ricotta', 'goat cheese']],
  eggs: ['Eggs', ['egg']], fish: ['Fish', ['salmon', 'tuna', 'cod', 'fish', 'sardine', 'trout', 'mackerel']], gluten: ['Gluten', ['bread', 'tortilla', 'toast', 'pasta', 'wheat', 'flour', 'wrap', 'bagel', 'noodle', 'couscous', 'crostini', 'pita', 'bun', 'cracker', 'spaghetti', 'barley']],
  nuts: ['Nuts', ['almond', 'walnut', 'peanut', 'cashew', 'pecan', 'hazelnut', 'pistachio', ' nut', 'nut butter']], red: ['Red meat', ['beef', 'pork', 'lamb', 'ham', 'bacon', 'sausage', 'steak', 'salami', 'mince', 'prosciutto', 'chorizo']],
  seafood: ['Seafood', ['salmon', 'tuna', 'cod', 'fish', 'shrimp', 'prawn', 'crab', 'lobster', 'mussel', 'squid', 'sardine']], seeds: ['Seeds', ['chia', 'flax', 'sesame', 'sunflower', 'pumpkin seed', 'seed']],
  shellfish: ['Shellfish', ['shrimp', 'prawn', 'crab', 'lobster', 'mussel', 'clam', 'oyster', 'scallop']], soy: ['Soy', ['tofu', 'soy', 'edamame', 'tempeh', 'miso']] };
function recipeOK(r) {
  if (!r.diets.includes(S.user.diet)) return false;
  const txt = ` ${r.n} ${(r.ing || []).join(' ')} `.toLowerCase();
  return !(S.user.exclude || []).some((x) => (EXCL[x] ? EXCL[x][1] : [x.toLowerCase()]).some((w) => txt.includes(w)));
}

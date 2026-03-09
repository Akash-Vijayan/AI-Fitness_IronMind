/**
 * Core Rule-Based Logic for Fitness AI
 * No external APIs used. Pure mathematical formulas and logic.
 */

// BMI Calculation
export const calculateBMI = (weight, height) => {
    if (!weight || !height) return 0;
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
};

export const getBMICategory = (bmi) => {
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Normal";
    if (bmi < 30) return "Overweight";
    return "Obese";
};

// Basal Metabolic Rate (Mifflin-St Jeor Equation)
export const calculateBMR = (weight, height, age, gender) => {
    if (gender === "Male") {
        return 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
        return 10 * weight + 6.25 * height - 5 * age - 161;
    }
};

// Total Daily Energy Expenditure (TDEE)
export const calculateTDEE = (bmr, activityLevel) => {
    const multipliers = {
        "Low": 1.2,
        "Moderate": 1.55,
        "Active": 1.725
    };
    return Math.round(bmr * multipliers[activityLevel]);
};

// Nutrition Strategy
export const getNutritionStrategy = (goal, tdee) => {
    let targetCalories, calorieGoalType;

    if (goal === "Lose Fat") {
        targetCalories = Math.round(tdee * 0.8); // 20% deficit
        calorieGoalType = "Deficit";
    } else if (goal === "Gain Muscle") {
        targetCalories = Math.round(tdee * 1.1); // 10% surplus
        calorieGoalType = "Surplus";
    } else {
        targetCalories = tdee;
        calorieGoalType = "Maintain";
    }

    // Distribution in grams (Simplified calculation for the UI)
    const proteinGrams = Math.round((targetCalories * 0.3) / 4);
    const fatsGrams = Math.round((targetCalories * 0.25) / 9);
    const carbsGrams = Math.round((targetCalories * 0.45) / 4);

    return { targetCalories, calorieGoalType, proteinGrams, carbsGrams, fatsGrams };
};

// Workout Generator Logic
export const generateWorkoutPlan = (type, days, goal) => {
    const plans = {
        "Home Workout": {
            "3 Days": [
                { name: "Pushups", reps: "12-15", sets: 3, rest: "60s", muscles: ["Chest", "Triceps"], cals: 80 },
                { name: "Bodyweight Squats", reps: "15-20", sets: 3, rest: "60s", muscles: ["Quads", "Glutes"], cals: 100 },
                { name: "Plank", reps: "45s", sets: 3, rest: "45s", muscles: ["Core"], cals: 40 },
                { name: "Lunges", reps: "12 per leg", sets: 3, rest: "60s", muscles: ["Legs"], cals: 90 },
                { name: "Glute Bridges", reps: "15", sets: 3, rest: "60s", muscles: ["Glutes", "Hamstrings"], cals: 70 }
            ],
            "5 Days": [
                { name: "Burpees", reps: "10", sets: 4, rest: "60s", muscles: ["Full Body"], cals: 120 },
                { name: "Pushups", reps: "15", sets: 4, rest: "60s", muscles: ["Chest", "Shoulders"], cals: 100 },
                { name: "Mountain Climbers", reps: "30s", sets: 4, rest: "45s", muscles: ["Core", "Cardio"], cals: 60 },
                { name: "Jump Squats", reps: "15", sets: 3, rest: "60s", muscles: ["Legs", "Explosive"], cals: 110 },
                { name: "Diamond Pushups", reps: "10", sets: 3, rest: "60s", muscles: ["Triceps"], cals: 70 }
            ]
        },
        "Gym Workout": {
            "3 Days": [
                { name: "Bench Press", reps: "8-10", sets: 3, rest: "90s", muscles: ["Chest"], cals: 150 },
                { name: "Lat Pulldowns", reps: "10-12", sets: 3, rest: "90s", muscles: ["Back"], cals: 120 },
                { name: "Dumbbell Squats", reps: "12", sets: 3, rest: "90s", muscles: ["Legs"], cals: 180 },
                { name: "Overhead Press", reps: "10", sets: 3, rest: "90s", muscles: ["Shoulders"], cals: 110 },
                { name: "Deadlifts", reps: "8", sets: 3, rest: "120s", muscles: ["Back", "Legs"], cals: 200 }
            ],
            "5 Days": [
                { name: "Barbell Squats", reps: "8", sets: 4, rest: "120s", muscles: ["Legs"], cals: 250 },
                { name: "Incline Bench Press", reps: "10-12", sets: 4, rest: "90s", muscles: ["Upper Chest"], cals: 160 },
                { name: "Barbell Rows", reps: "10", sets: 4, rest: "90s", muscles: ["Back"], cals: 140 },
                { name: "Lateral Raises", reps: "15", sets: 3, rest: "60s", muscles: ["Shoulders"], cals: 60 },
                { name: "Bicep Curls", reps: "12", sets: 3, rest: "60s", muscles: ["Biceps"], cals: 50 },
                { name: "Tricep Pushdowns", reps: "12", sets: 3, rest: "60s", muscles: ["Triceps"], cals: 50 }
            ]
        }
    };

    // Default to 3 days if 7 days (7 days just repeats or adds cardio)
    let basePlan = plans[type][days] || plans[type]["3 Days"];

    // Customizing based on goal
    if (goal === "Lose Fat") {
        basePlan = basePlan.map(ex => ({ ...ex, reps: "15-20", rest: "45s" }));
    } else if (goal === "Gain Muscle") {
        basePlan = basePlan.map(ex => ({ ...ex, reps: "6-10", rest: "90s" }));
    }

    return {
        programName: `${goal} ${type}`,
        difficulty: goal === "Lose Fat" ? "Intermediate" : "Advanced",
        estimatedTime: "45-60 min",
        focusArea: goal === "Gain Muscle" ? "Hypertrophy" : "Fat Loss",
        totalExercises: basePlan.length,
        exercises: basePlan
    };
};

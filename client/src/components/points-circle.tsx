import React from "react";
import { motion } from "framer-motion";

interface PointsCircleProps {
  points: number;
  goal: number;
}

export function PointsCircle({ points, goal }: PointsCircleProps) {
  const size = 280;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  
  const rawProgress = points / goal;
  const progress = Math.min(Math.max(rawProgress, 0), 1);
  const strokeDashoffset = circumference - progress * circumference;
  
  const isGoalReached = points >= goal;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative w-[280px] h-[280px] drop-shadow-xl">
        {/* Background Track */}
        <svg className="w-full h-full -rotate-90 transform" viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-secondary/50"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress Gradient */}
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--accent))" />
            </linearGradient>
            <linearGradient id="gradient-success" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" /> {/* Emerald 500 */}
              <stop offset="100%" stopColor="#047857" /> {/* Emerald 700 */}
            </linearGradient>
          </defs>
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={isGoalReached ? "url(#gradient-success)" : "url(#gradient)"}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>

        {/* Inner Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col items-center"
          >
            <span className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              Aditi's Points
            </span>
            <div className="flex items-baseline gap-1">
              <span className={`text-6xl font-display font-bold tracking-tighter ${isGoalReached ? 'text-emerald-500' : 'text-foreground'}`}>
                {points}
              </span>
              <span className="text-2xl font-medium text-muted-foreground">
                / {goal}
              </span>
            </div>
            {isGoalReached && (
              <motion.span 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 text-sm font-bold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full"
              >
                Goal Reached! 🎉
              </motion.span>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// Icons that can be referenced BY NAME from src/data/ecellData.js (e.g. icon: 'Rocket').
// To make another Lucide icon available, import it here and add it to the map.
import {
  Rocket, Lightbulb, Users, Mic, Handshake, Megaphone, Palette, Code, Camera, Briefcase,
  Target, Compass, TrendingUp, GraduationCap, BookOpen, Award, Network, Sparkles,
  CalendarDays, Landmark, Newspaper, Trophy, Layers, Flag, Heart, PenTool, Presentation,
} from 'lucide-react';

const iconMap = {
  Rocket, Lightbulb, Users, Mic, Handshake, Megaphone, Palette, Code, Camera, Briefcase,
  Target, Compass, TrendingUp, GraduationCap, BookOpen, Award, Network, Sparkles,
  CalendarDays, Landmark, Newspaper, Trophy, Layers, Flag, Heart, PenTool, Presentation,
};

export const getIcon = (name, Fallback = Sparkles) => iconMap[name] || Fallback;

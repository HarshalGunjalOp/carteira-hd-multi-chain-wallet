"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { Switch } from "./ui/switch";
import { useTheme } from "next-themes";



export default function ThemeToggle() {
  const [checked, setChecked] = React.useState(false);
  const { setTheme } = useTheme()

  const handleThemeChange = (value: boolean) => {
    setChecked(value)
    setTheme(value ? "dark" : "light")
  }

  return (
    <div className="flex items-center space-x-3">
      <Sun className="size-4" />
      <Switch
        checked={checked}
        onCheckedChange={handleThemeChange}
        aria-label="Toggle theme"
      />
      <Moon className="size-4" />
    </div>
  );
}
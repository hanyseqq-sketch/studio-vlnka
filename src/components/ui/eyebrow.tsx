import React from "react";

export interface EyebrowProps {
  className?: string;
}

export function Eyebrow({ className }: EyebrowProps) {
  const classes = ["eyebrow", className].filter(Boolean).join(" ");
  return <p className={classes} />;
}
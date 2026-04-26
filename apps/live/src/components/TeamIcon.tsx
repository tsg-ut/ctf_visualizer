"use client";

import { useState } from "react";
import { getTeamColor, getTeamInitials } from "@/lib/colors";

interface TeamIconProps {
  teamId: number;
  teamName: string;
  size: number;
  index: number; // カラー決定用
  style?: React.CSSProperties;
  className?: string;
}

export function TeamIcon({
  teamId,
  teamName,
  size,
  index,
  style,
  className,
}: TeamIconProps) {
  const [error, setError] = useState(false);
  const teamColor = getTeamColor(index);

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: teamColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.4,
        fontWeight: 700,
        color: "white",
        flexShrink: 0,
        overflow: "hidden",
        position: "relative",
        ...style,
      }}
    >
      {!error ? (
        <img
          src={`/icons/${teamId}.png`}
          alt={teamName}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
          onError={() => setError(true)}
        />
      ) : (
        <span>{getTeamInitials(teamName)}</span>
      )}
    </div>
  );
}

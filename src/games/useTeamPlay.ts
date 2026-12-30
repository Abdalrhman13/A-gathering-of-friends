import { useCallback, useState } from "react";
import type { TeamMode, TeamNames } from "../components/TeamModeSetup";

export default function useTeamPlay(initialMode: TeamMode = "solo") {
  const [mode, setMode] = useState<TeamMode>(initialMode);
  const [teamNames, setTeamNames] = useState<TeamNames>(["", ""]);
  const [teamScores, setTeamScores] = useState<[number, number]>([0, 0]);
  const [currentTeam, setCurrentTeam] = useState<0 | 1>(0);

  const setTeamName = (teamIndex: 0 | 1, name: string) => {
    setTeamNames((names) => teamIndex === 0 ? [name, names[1]] : [names[0], name]);
  };

  const resetTeamPlay = () => {
    setTeamScores([0, 0]);
    setCurrentTeam(0);
  };

  const advanceTeam = useCallback(() => {
    setCurrentTeam((team) => team === 0 ? 1 : 0);
  }, []);

  const teamLabels: TeamNames = [
    teamNames[0].trim() || "الفريق أ",
    teamNames[1].trim() || "الفريق ب",
  ];

  return {
    mode,
    setMode,
    teamNames,
    setTeamName,
    teamLabels,
    teamScores,
    setTeamScores,
    currentTeam,
    resetTeamPlay,
    advanceTeam,
  };
}

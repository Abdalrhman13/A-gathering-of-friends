export type TeamMode = "solo" | "teams";
export type TeamNames = [string, string];

export function teamNamesComplete(teamNames: TeamNames): boolean {
  return teamNames.every((name) => name.trim().length > 0);
}

interface TeamModeSetupProps {
  mode: TeamMode | null;
  onModeChange?: (mode: TeamMode) => void;
  teamNames: TeamNames;
  onTeamNameChange: (teamIndex: 0 | 1, name: string) => void;
}

interface TeamTurnBannerProps {
  teamIndex: 0 | 1;
  teamName: string;
}

interface TeamScoreboardProps {
  teamNames: TeamNames;
  scores: [number, number];
  currentTeam: 0 | 1;
  answered: boolean;
}

export default function TeamModeSetup({ mode, onModeChange, teamNames, onTeamNameChange }: TeamModeSetupProps) {
  return (
    <div className="team-mode-controls">
      {mode !== null && onModeChange && (
        <div className="field-group">
          <span className="quiz-label">طريقة اللعب</span>
          <div className="option-row">
            {(["solo", "teams"] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={`option-button ${mode === value ? "selected" : ""}`}
                onClick={() => onModeChange(value)}
                aria-pressed={mode === value}
              >
                {value === "solo" ? "لعب فردي" : "فريقان"}
              </button>
            ))}
          </div>
        </div>
      )}
      {mode !== "solo" && (
        <div className="team-name-fields">
          {teamNames.map((name, index) => (
            <label className="team-name-field" key={index}>
              <span className="quiz-label">اسم الفريق {index === 0 ? "أ" : "ب"}</span>
              <input
                type="text"
                value={name}
                onChange={(event) => onTeamNameChange(index === 0 ? 0 : 1, event.target.value)}
                placeholder={`مثال: ${index === 0 ? "الصقور" : "النمور"}`}
                maxLength={24}
                autoComplete="off"
                required
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function TeamTurnBanner({ teamIndex, teamName }: TeamTurnBannerProps) {
  return (
    <div className={`team-turn-banner ${teamIndex === 0 ? "team-a" : "team-b"}`} role="status" aria-live="polite">
      دوركم الآن يا {teamName}!
    </div>
  );
}

export function TeamScoreboard({ teamNames, scores, currentTeam, answered }: TeamScoreboardProps) {
  return (
    <div className="quiz-team-score" aria-label="نتيجة الفريقين">
      {teamNames.map((teamName, index) => (
        <span className={currentTeam === index && !answered ? "is-current" : ""} key={index}>
          {teamName} <strong>{scores[index]}</strong>
        </span>
      ))}
    </div>
  );
}

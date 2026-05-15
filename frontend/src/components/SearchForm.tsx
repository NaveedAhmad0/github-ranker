import { useState, type SyntheticEvent } from "react";
import type { SearchParams } from "../types";

const LANGUAGES = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Go",
  "Rust",
  "Java",
  "C#",
  "C++",
  "PHP",
  "Ruby",
  "Swift",
  "Kotlin",
];

// GitHub recognises language names made of letters, digits, +, #, -, .
// Gibberish like "asdfgh" passes this but will be caught by the backend.
// This regex blocks obviously invalid characters at least.
const LANGUAGE_REGEX = /^[a-zA-Z0-9+#.\-\s]{1,50}$/;

interface Props {
  onSearch: (p: SearchParams) => void;
  loading: boolean;
}

export function SearchForm({ onSearch, loading }: Props) {
  const [language, setLanguage] = useState("TypeScript");
  const [customLanguage, setCustomLanguage] = useState("");
  const [customError, setCustomError] = useState("");
  const [createdAfter, setCreatedAfter] = useState("2020-01-01");
  const [perPage, setPerPage] = useState(30);
  const [sort, setSort] = useState<SearchParams["sort"]>("score");

  const effectiveLang =
    language === "__custom__" ? customLanguage.trim() : language;

  function validateCustomLangauge(value: string): string {
    if (!value.trim()) return "Please enter a language name.";

    if (!LANGUAGE_REGEX.test(value.trim()))
      return "Language name contains invalid characters.";

    return "";
  }

  function handleCustomLanguageChange(value:string) {
    setCustomLanguage(value);

    if (customError) setCustomError(validateCustomLangauge(value));
  }

  function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    if (language === "__custom__") {
      const err = validateCustomLangauge(customLanguage);

      if (err) {
        setCustomError(err);
        return;
      }
    }

    setCustomError("");

    onSearch({ language:effectiveLang, createdAfter, perPage, sort });
  }

  const isValid =
    language !== "__custom__"
      ? createdAfter.length === 10
      : customLanguage.trim().length > 0 &&
        !customError &&
        createdAfter.length === 10;

  return (
    <form
      onSubmit={handleSubmit}
      className="search-form"
      aria-label="Repository search"
    >
      <div className="form-row">
        <div className="field">
          <label htmlFor="language">Language</label>
          <select
            id="language"
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              setCustomLanguage("");
              setCustomError("");
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
            <option value="__custom__">Other…</option>
          </select>
        </div>

        {language === "__custom__" && (
          <div className="field">
            <label htmlFor="customLang">Custom language</label>

            <input
              id="customLang"
              type="text"
              value={customLanguage}
              autoFocus
              placeholder="e.g. Elixir"
              aria-describedby={customError ? "customLang-error" : undefined}
              aria-invalid={!!customError}
              onChange={(e) => handleCustomLanguageChange(e.target.value)}
            />

            {customError && (
              <span id="customLang-error" className="field-error" role="alert">
                {customError}
              </span>
            )}
          </div>
        )}

        <div className="field">
          <label htmlFor="createdAfter">Created after</label>

          <input
            id="createdAfter"
            type="date"
            value={createdAfter}
            max={new Date().toISOString().split("T")[0]}
            onChange={(e) => setCreatedAfter(e.target.value)}
            required
          />
        </div>
        <div className="field field--sm">
          <label htmlFor="perPage">Results</label>
          <select
            id="perPage"
            value={perPage}
            onChange={(e) => setPerPage(Number(e.target.value))}
          >
            {[10, 20, 30, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="sort">Sort by</label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SearchParams["sort"])}
          >
            <option value="score">Popularity score</option>
            <option value="stars"> Stars</option>
            <option value="forks">Forks</option>
            <option value="updated"> Recently updated</option>
          </select>
        </div>
      </div>
      <button
        type="submit"
        disabled={loading || !isValid}
        className="btn-search"
      >
        {loading ? "Searching…" : "Search repositories"}
      </button>
    </form>
  );
}

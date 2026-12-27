import { useEffect, useState } from "react";
import { Form, Button, FormControl, InputGroup, ListGroup } from "react-bootstrap";
import SearchIcon from "@mui/icons-material/Search";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import { searchCity } from "../utils/weatherApi";
import { loadRecent, saveRecent } from "../utils/recent";

const MIN_LETTERS = 3;

function Highlight({ text, term }) {
  const at = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <strong>{text.slice(at, at + term.length)}</strong>
      {text.slice(at + term.length)}
    </>
  );
}

function SearchBox({ onSelect, onLocate }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState({ term: "", places: [], failed: false });
  const [recent, setRecent] = useState(loadRecent);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const term = query.trim();
  const typing = term.length >= MIN_LETTERS;

  // Wait for a short pause in typing; cancel the older request
  useEffect(() => {
    if (term.length < MIN_LETTERS) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchCity(term, controller.signal)
        .then((places) => setFound({ term, places, failed: false }))
        .catch((e) => {
          if (e.name !== "AbortError") setFound({ term, places: [], failed: true });
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  const ready = found.term === term;
  const options = typing ? (ready ? found.places : []) : term ? [] : recent;

  let message = "";
  if (term && !typing) message = `Type at least ${MIN_LETTERS} letters.`;
  else if (typing && !ready) message = "Searching…";
  else if (typing && found.failed) message = "Search failed. Check your connection.";
  else if (typing && !options.length) message = "No matching place found.";

  const choose = (place) => {
    setRecent(saveRecent(place));
    setQuery("");
    setOpen(false);
    setActive(-1);
    onSelect(place);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const pick = options[active] ?? (typing ? options[0] : null);
    if (pick) choose(pick);
    else setOpen(true);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setOpen(true);
      setActive((i) => (i < 0 && step < 0 ? options.length - 1 : (i + step + options.length) % options.length));
    }
  };

  const showList = open && (options.length > 0 || message);

  return (
    <Form className="search-form ms-auto" onSubmit={handleSubmit} autoComplete="off">
      <InputGroup>
        <FormControl
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
          placeholder="Search city or location..."
          aria-label="Search city or location"
          role="combobox"
          aria-expanded={Boolean(showList)}
          aria-controls="place-options"
          aria-activedescendant={showList && active >= 0 ? `place-${active}` : undefined}
          className="transparent-input"
        />
        <Button type="submit" variant="outline-info" aria-label="Search">
          <SearchIcon />
        </Button>
        <Button
          variant="outline-info"
          aria-label="Use my location"
          title="Use my location"
          onClick={() => {
            setQuery("");
            onLocate();
          }}
        >
          <MyLocationIcon />
        </Button>
      </InputGroup>

      {showList && (
        // keeps the input focused while clicking a suggestion
        <ListGroup className="search-results" id="place-options" role="listbox" onMouseDown={(e) => e.preventDefault()}>
          {!term && <ListGroup.Item className="search-heading">Recent searches</ListGroup.Item>}
          {message && <ListGroup.Item>{message}</ListGroup.Item>}
          {options.map((place, i) => (
            <ListGroup.Item
              key={place.id}
              id={`place-${i}`}
              role="option"
              aria-selected={i === active}
              action
              type="button"
              active={i === active}
              onClick={() => choose(place)}
            >
              <Highlight text={place.name} term={typing ? term : ""} />
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
    </Form>
  );
}

export default SearchBox;

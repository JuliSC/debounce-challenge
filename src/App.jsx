import { useCallback, useState, useRef, useMemo, useEffect } from "react";
import debounce from "lodash.debounce";

// const fn = debounce(callback, timeout);
// https://lodash.com/docs/4.17.11#debounce
/**
1. Display the input value under the input field
after certain time (e.g. 1s) using debounce

2. Once the debounced value appears,
After certain time (e.g. 5s), clear both the values

3. Display a countdown on the right of the input,
which updates every second and shows how much time
is remaining before clearing

Use case:
- User types, stops
- 1 second passes
- Display value appears
- User starts typing, and keeps typing for longer than 5 seconds, but suddenly values gets cleared. why?
*/

import "./App.css";

const COUNTDOWN_TIME = 5;

export default function App() {
  const [inputValue, setInputValue] = useState("");
  const [countdown, setCountdown] = useState(null);
  const inputRef = useRef();
  const timerRef = useRef();
  const timerExpiresAtRef = useRef(null);

  const resetTimer = useCallback(() => {
    setCountdown(null);
    clearInterval(timerRef.current);
  }, []);

  const resetValue = useCallback(() => {
    setInputValue("");
    inputRef.current.value = "";
  }, []);

  const clearSearch = useCallback(() => {
    resetValue();
    resetTimer();
  }, [resetTimer, resetValue]);

  const updateTimerCountdown = useCallback(() => {
    const remaining = Math.ceil(
      (timerExpiresAtRef.current - Date.now()) / 1000,
    );

    if (remaining <= 0) {
      clearSearch();
    } else {
      setCountdown(remaining);
    }
  }, [clearSearch]);

  const initiateTimerCountdown = useCallback(() => {
    resetTimer();
    updateTimerCountdown();
    const timerId = setInterval(updateTimerCountdown, 1000);
    timerRef.current = timerId;
  }, [resetTimer, updateTimerCountdown]);

  const handleInputChange = useCallback(
    (value) => {
      setInputValue(value);
      if (value === "") return;
      initiateTimerCountdown();
    },
    [initiateTimerCountdown],
  );

  const debouncedHandleInputChange = useMemo(
    // eslint-disable-next-line react-hooks/refs
    () => debounce(handleInputChange, 500),
    [handleInputChange],
  );

  const onInputChange = useCallback(
    (el) => {
      resetTimer();
      timerExpiresAtRef.current = Date.now() + COUNTDOWN_TIME * 1000;
      debouncedHandleInputChange(el.target.value);
    },
    [debouncedHandleInputChange, resetTimer],
  );

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      debouncedHandleInputChange.cancel();
    };
  }, [debouncedHandleInputChange]);

  return (
    <div className="App">
      <h1>Search input...</h1>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 8,
        }}
      >
        <input ref={inputRef} onChange={onInputChange} />
        <h3
          style={{
            fontVariantNumeric: "tabular-nums",
            opacity: countdown === null ? 0 : 1,
          }}
        >
          {countdown !== null ? countdown : "0"}
        </h3>
      </div>
      <h3>{inputValue}</h3>
    </div>
  );
}

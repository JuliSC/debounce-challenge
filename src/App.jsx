import { useCallback, useState, useRef, useMemo, useEffect } from "react";
import debounce from "lodash.debounce";
import { motion, AnimatePresence } from "motion/react";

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

const createFadeInAnimation = (direction = "from-left") => {
  // This would be better with TS
  const initialXMap = {
    "from-left": -200,
    "from-right": 200,
  };

  return {
    initial: { x: initialXMap[direction], opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
      duration: 0.5,
      delay: 0.5,
    },
  };
};

const createProgressBarAnimation = (duration) => ({
  initial: { width: "100%" },
  animate: {
    width: 0,
  },
  transition: {
    duration: duration,
    ease: "linear",
  },
});

const inputValueAnimation = {
  initial: { scale: 0.5, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.5, opacity: 0 },
  transition: {
    type: "spring",
    stiffness: 100,
    damping: 15,
    duration: 0.5,
  },
};

export default function App() {
  const [inputValue, setInputValue] = useState("");
  const [countdown, setCountdown] = useState(null);
  const inputRef = useRef();
  const timerRef = useRef();
  const timerExpiresAtRef = useRef(null);
  const [progressKey, setProgressKey] = useState(0);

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
    setProgressKey((prev) => prev + 1);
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
    setProgressKey((prev) => prev + 1);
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

  const timeLeftColor = useMemo(() => {
    if (countdown === 1) return "#FF0000";
    if (countdown <= 3) return "#FF8C00";
    return "#00FF00";
  }, [countdown]);

  const countdownOpacity = useMemo(() => {
    return countdown === null ? 0 : 1;
  }, [countdown]);

  const countdownStyle = useMemo(
    () => ({
      opacity: countdownOpacity,
      color: timeLeftColor,
    }),
    [timeLeftColor, countdownOpacity],
  );

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      debouncedHandleInputChange.cancel();
    };
  }, [debouncedHandleInputChange]);

  return (
    <div className="App">
      <motion.h1 {...createFadeInAnimation("from-left")}>
        Search input...
      </motion.h1>
      <motion.div className="content" {...createFadeInAnimation("from-right")}>
        <div className="search-input-wrapper">
          <input
            className="search-input"
            ref={inputRef}
            onChange={onInputChange}
          />
          <motion.div
            key={progressKey}
            className="progress"
            style={{
              opacity: countdown === null ? 0 : 1,
              backgroundColor: timeLeftColor,
            }}
            {...createProgressBarAnimation(COUNTDOWN_TIME)}
          />
        </div>
        <span className="countdown" style={countdownStyle}>
          {countdown !== null ? countdown : "0"}...
        </span>
      </motion.div>
      <AnimatePresence mode="wait">
        {inputValue && (
          <motion.h3
            layout="position"
            style={{
              display: "inline-block",
            }}
            {...inputValueAnimation}
          >
            {inputValue}
          </motion.h3>
        )}
      </AnimatePresence>
    </div>
  );
}

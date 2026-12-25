import { FC, useCallback, useEffect, useRef, useState } from "react";
import { useSocketEventsContext } from "@/socket/socket-events-context";
import { useRoomLobbyContext } from "../lobby/room-lobby-context";
import { useGameSessionContext } from "../game-session-context";
import styles from "./game-playing.module.scss";
import { Button } from "../../common";
import { GamePlayers } from "./game-players";
import { GameTimers } from "./game-timers";
import { CurrentQuestion } from "./current-question";
import { GameSpeech } from "./game-speech";

export const GamePlaying: FC = () => {
  const [showCorrect, setShowCorrect] = useState(false);
  const {
    events: {
      userChoseAnswer,
      showNewQuestionInGame,
      showQuestionPossibleAnswers,
      showQuestionCorrectAnswersInGame,
      endGame,
      updateGameStage,
    },
  } = useSocketEventsContext();

  const {
    currentGameSessionApi: {
      api: { responseData, setResponseData, isPending, error },
      clearCache: clearGameSessionCache,
      fetchData: fetchCurrentGameSession,
    },
  } = useGameSessionContext();

  const {
    currentRoomApi: { fetchData: fetchRoomLobbyData },
  } = useRoomLobbyContext();

  const hasGameDataRef = useRef(Boolean(responseData.data));
  const isRefreshingRef = useRef(false);

  useEffect(() => {
    hasGameDataRef.current = Boolean(responseData.data);
  }, [responseData.data]);

  const refreshGameSession = useCallback(() => {
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;
    void fetchCurrentGameSession().finally(() => {
      isRefreshingRef.current = false;
    });
  }, [fetchCurrentGameSession]);

  const canUpdateGame = useCallback(() => {
    if (!hasGameDataRef.current) {
      refreshGameSession();
      return false;
    }
    return true;
  }, [refreshGameSession]);

  useEffect(() => {
    refreshGameSession();
  }, [refreshGameSession]);

  useEffect(() => {
    userChoseAnswer.on(({ userAnswer }) => {
      if (!canUpdateGame()) return;
      setResponseData((prevState) => {
        if (!prevState.data) return prevState;
        return {
          ...prevState,
          data: {
            ...prevState.data,
            playersData: {
              ...prevState.data.playersData,
              ...userAnswer,
            },
          },
        };
      });
    });
    return () => {
      userChoseAnswer.off();
    };
  }, [userChoseAnswer, setResponseData, canUpdateGame]);

  useEffect(() => {
    showNewQuestionInGame.on(({ data, questionData }) => {
      if (!canUpdateGame()) return;
      setShowCorrect(false);
      setResponseData((prevState) => {
        if (!prevState.data) return prevState;
        return {
          ...prevState,

          data: {
            ...prevState.data,
            ...data,
            currentQuestion: { ...questionData, answers: [] },
          },
        };
      });
    });
    return () => {
      showNewQuestionInGame.off();
    };
  }, [showNewQuestionInGame, setResponseData, canUpdateGame]);

  useEffect(() => {
    showQuestionPossibleAnswers.on((data) => {
      if (!canUpdateGame()) return;
      setShowCorrect(false);
      setResponseData((prevState) => {
        if (!prevState.data) return prevState;
        return { ...prevState, data: { ...prevState.data, ...data } };
      });
    });
    return () => {
      showQuestionPossibleAnswers.off();
    };
  }, [showQuestionPossibleAnswers, setResponseData, canUpdateGame]);

  useEffect(() => {
    showQuestionCorrectAnswersInGame.on((data) => {
      if (!canUpdateGame()) return;
      setShowCorrect(true);
      setResponseData((prevState) => {
        if (!prevState.data) return prevState;
        return { ...prevState, data: { ...prevState.data, ...data } };
      });
    });
    return () => {
      showQuestionCorrectAnswersInGame.off();
    };
  }, [showQuestionCorrectAnswersInGame, setResponseData, canUpdateGame]);

  useEffect(() => {
    endGame.on((data) => {
      if (!canUpdateGame()) return;
      setResponseData((prevState) => {
        if (!prevState.data) return prevState;
        return { ...prevState, data: { ...prevState.data, ...data } };
      });
    });
    return () => {
      endGame.off();
    };
  }, [endGame, setResponseData, canUpdateGame]);

  useEffect(() => {
    updateGameStage.on((data) => {
      if (!canUpdateGame()) return;
      setResponseData((prevState) => {
        if (!prevState.data) return prevState;
        return { ...prevState, data: { ...prevState.data, ...data } };
      });
    });
    return () => {
      updateGameStage.off();
    };
  }, [updateGameStage, setResponseData, canUpdateGame]);

  if (!responseData.data) {
    return (
      <div className={styles.gamePlayingWrapper}>
        {isPending !== false ? (
          <p>Loading game...</p>
        ) : (
          <>
            <p>
              {error
                ? "Could not load the current game."
                : "Game session not found."}
            </p>
            <Button onClick={refreshGameSession} defaultButtonType="info">
              Retry
            </Button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={styles.gamePlayingWrapper}>
      {!responseData.data.isFinished ? (
        <>
          <div className={styles.speechOptions}>
            <GameSpeech />
          </div>
          <div className={styles.gameDetailsWrapper}>
            <div className={styles.timer}>
              <GameTimers />
            </div>
            <div className={styles.players}>
              <GamePlayers />
            </div>
            <div className={styles.gameDetails}>
              <CurrentQuestion showCorrect={showCorrect} />
            </div>
          </div>
        </>
      ) : (
        <div className={styles.gameResultWrapper}>
          <h2>Game is finished. TODO: Match results or redirect</h2>
          <Button
            onClick={() => {
              fetchRoomLobbyData();
              clearGameSessionCache();
            }}
            defaultButtonType="info"
          >
            Back to room lobby
          </Button>
        </div>
      )}
    </div>
  );
};

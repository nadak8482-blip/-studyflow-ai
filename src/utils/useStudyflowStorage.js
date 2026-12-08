
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";

const columnMap = {
  "studyflow-subjects": "subjects",
  "studyflow-tasks": "tasks",
  "studyflow-timer-seconds": "timer_seconds",
  "studyflow-total-seconds": "total_seconds",
  "studyflow-weekly-activity": "weekly_activity",
};

export function useStudyflowStorage(key, fallback) {
  const column = columnMap[key];

  const [value, setValue] = useState(fallback);
  const valueRef = useRef(fallback);
  const userIdRef = useRef(null);
  const loadedRef = useRef(false);

  const loadData = useCallback(async () => {
    if (!column) {
      console.error("Unknown StudyFlow storage key:", key);
      return;
    }

    loadedRef.current = false;

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        userIdRef.current = null;
        valueRef.current = fallback;
        setValue(fallback);
        return;
      }

      userIdRef.current = user.id;

      const { error: insertError } = await supabase
        .from("studyflow_data")
        .upsert(
          { user_id: user.id },
          {
            onConflict: "user_id",
            ignoreDuplicates: true,
          }
        );

      if (insertError) throw insertError;

      const { data, error } = await supabase
        .from("studyflow_data")
        .select(column)
        .eq("user_id", user.id)
        .single();

      if (error) throw error;

      const savedValue = data[column] ?? fallback;

      valueRef.current = savedValue;
      setValue(savedValue);
      loadedRef.current = true;
    } catch (error) {
      console.error("StudyFlow loading error:", error.message);
    }
  }, [key, column]);

  useEffect(() => {
    loadData();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadData();
    });

    const sync = () => loadData();

    window.addEventListener(`studyflow:${key}`, sync);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener(`studyflow:${key}`, sync);
    };
  }, [loadData, key]);

  const updateValue = useCallback(
    (nextValue) => {
      const next =
        typeof nextValue === "function"
          ? nextValue(valueRef.current)
          : nextValue;

      valueRef.current = next;
      setValue(next);

      const userId = userIdRef.current;

      if (!userId || !loadedRef.current || !column) {
        console.error("StudyFlow data is not ready to save.");
        return;
      }

      supabase
        .from("studyflow_data")
        .update({ [column]: next })
        .eq("user_id", userId)
        .then(({ error }) => {
          if (error) {
            console.error("StudyFlow saving error:", error.message);
          }
        });
    },
    [column]
  );

  return [value, updateValue];
}

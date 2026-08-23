import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AppMode, SpeechEvent, MaterializedItem, DisambiguationOption } from './types/events';
import { GroceryItem } from './types/catalog';
import {
  getStoredEvents,
  saveEventsToStorage,
  computeMaterializedList,
  INITIAL_SEED_EVENTS,
} from './store/eventStore';
import { getCalculatedRepurchaseSuggestions } from './data/mockHistory';
import { parseUtterance } from './parser/eventParser';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useAudioFeedback } from './hooks/useAudioFeedback';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';

import { Header } from './components/layout/Header';
import { TimeTravelDrawer } from './components/layout/TimeTravelDrawer';
import { ExpandableVoiceDock } from './components/voice/ExpandableVoiceDock';
import { DisambiguationStrip } from './components/voice/DisambiguationStrip';
import { KitchenView } from './components/kitchen/KitchenView';
import { StoreView } from './components/store/StoreView';
import { Sparkles } from 'lucide-react';

export function App() {
  const [events, setEvents] = useState<SpeechEvent[]>(getStoredEvents);
  const [timeTravelIndex, setTimeTravelIndex] = useState<number>(-1);
  const [mode, setMode] = useState<AppMode>('kitchen');
  const [isEventDrawerOpen, setIsEventDrawerOpen] = useState<boolean>(false);
  const [disambiguationOptions, setDisambiguationOptions] = useState<DisambiguationOption[] | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<{ message: string; sub?: string } | null>(null);
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(false);

  const [interimEvents, setInterimEvents] = useState<SpeechEvent[]>([]);

  const { playStartListen, playCommitChime, playCheckDing, playTick } = useAudioFeedback();
  const { speak } = useSpeechSynthesis();

  // Suggestions
  const suggestions = useMemo(() => getCalculatedRepurchaseSuggestions(), []);

  // Materialized Shopping List (Combines committed events + any live provisional interim events)
  const materializedItems = useMemo(() => {
    const combined = interimEvents.length > 0 ? [...events, ...interimEvents] : events;
    return computeMaterializedList(combined, timeTravelIndex);
  }, [events, interimEvents, timeTravelIndex]);

  // Persist events whenever committed list changes
  useEffect(() => {
    saveEventsToStorage(events);
  }, [events]);

  // Show temporary toast banner
  const showToast = useCallback((message: string, sub?: string) => {
    setFeedbackToast({ message, sub });
    setTimeout(() => {
      setFeedbackToast((current) => (current?.message === message ? null : current));
    }, 4000);
  }, []);

  // Core Utterance Execution Pipeline
  const processUtterance = useCallback(
    (rawTranscript: string, isInterim = false) => {
      if (!rawTranscript.trim()) return;

      const result = parseUtterance(rawTranscript, isInterim);

      if (isInterim) {
        setInterimEvents(result.events);
        return;
      }

      // Final committed utterance
      setInterimEvents([]);

      if (result.events.length === 0) return;

      // Check for Store check action
      if (result.events.some((e) => e.item === '__CURRENT_STORE_ITEM__')) {
        playCheckDing();
        // Toggle current unchecked store item
        const firstUnchecked = materializedItems.find((i) => !i.checked);
        if (firstUnchecked) {
          const checkEvt: SpeechEvent = {
            id: 'evt_' + Date.now().toString(36),
            timestamp: Date.now(),
            type: 'TOGGLE_CHECK',
            item: firstUnchecked.name,
            normalizedName: firstUnchecked.name,
            originalPhrase: rawTranscript,
            quantity: firstUnchecked.quantity,
            unit: firstUnchecked.unit,
            category: firstUnchecked.category,
            aisle: firstUnchecked.aisle,
            estimatedPrice: firstUnchecked.estimatedPrice,
            confidence: 0.99,
            sourceUtterance: rawTranscript,
          };
          setEvents((prev) => [...prev, checkEvt]);
          showToast(`Checked off ${firstUnchecked.name}!`);
        }
        return;
      }

      // Check for Clear List
      if (result.events.some((e) => e.type === 'CLEAR_LIST')) {
        const clearEvt = result.events[0];
        setEvents((prev) => [...prev, clearEvt]);
        playTick();
        showToast('Cleared entire shopping list');
        return;
      }

      // Append new parsed events to immutable log
      setEvents((prev) => [...prev, ...result.events]);
      setTimeTravelIndex(-1); // Reset time-travel to live projection
      playCommitChime();

      if (result.disambiguation && result.disambiguation.length > 0) {
        setDisambiguationOptions(result.disambiguation);
      }

      // Construct explanatory feedback
      let toastSub = '';
      if (result.isSelfCorrection) {
        toastSub = '⚡ Handled self-correction cleanly via event stream!';
      } else if (result.isCodeSwitched) {
        toastSub = `🥛 Hinglish terms: ${result.detectedHindiWords.join(', ')}`;
      }

      showToast(
        `Added ${result.events.length} item${result.events.length > 1 ? 's' : ''}`,
        toastSub
      );
    },
    [materializedItems, playCommitChime, playCheckDing, playTick, showToast]
  );

  // Web Speech Recognition
  const {
    isListening,
    interimTranscript,
    error: speechError,
    isSupported: hasSpeechSupport,
    toggleListening,
  } = useSpeechRecognition({
    onFinalResult: (finalText) => {
      processUtterance(finalText, false);
    },
    onInterimResult: (interimText) => {
      processUtterance(interimText, true);
    },
  });

  const handleToggleMic = () => {
    if (!isListening) {
      playStartListen();
    }
    toggleListening();
  };

  // Kitchen Card actions (which emit events!)
  const handleToggleCheck = (item: MaterializedItem) => {
    playTick();
    const evt: SpeechEvent = {
      id: 'evt_chk_' + Date.now().toString(36),
      timestamp: Date.now(),
      type: 'TOGGLE_CHECK',
      item: item.name,
      normalizedName: item.name,
      originalPhrase: item.name,
      quantity: item.quantity,
      unit: item.unit,
      category: item.category,
      aisle: item.aisle,
      estimatedPrice: item.estimatedPrice,
      confidence: 1.0,
      sourceUtterance: `manual check: ${item.name}`,
    };
    setEvents((prev) => [...prev, evt]);
  };

  const handleIncrementQty = (item: MaterializedItem) => {
    playTick();
    const newQty = item.quantity + 1;
    const evt: SpeechEvent = {
      id: 'evt_amend_' + Date.now().toString(36),
      timestamp: Date.now(),
      type: 'AMEND_QTY',
      item: item.name,
      normalizedName: item.name,
      originalPhrase: `make it ${newQty}`,
      quantity: newQty,
      previousQty: item.quantity,
      unit: item.unit,
      category: item.category,
      aisle: item.aisle,
      estimatedPrice: item.estimatedPrice,
      confidence: 1.0,
      sourceUtterance: `manual increment: ${item.name}`,
      notes: `Increased quantity to ${newQty}`,
    };
    setEvents((prev) => [...prev, evt]);
  };

  const handleDecrementQty = (item: MaterializedItem) => {
    playTick();
    if (item.quantity <= 1) {
      handleRemoveItem(item);
      return;
    }
    const newQty = item.quantity - 1;
    const evt: SpeechEvent = {
      id: 'evt_amend_' + Date.now().toString(36),
      timestamp: Date.now(),
      type: 'AMEND_QTY',
      item: item.name,
      normalizedName: item.name,
      originalPhrase: `make it ${newQty}`,
      quantity: newQty,
      previousQty: item.quantity,
      unit: item.unit,
      category: item.category,
      aisle: item.aisle,
      estimatedPrice: item.estimatedPrice,
      confidence: 1.0,
      sourceUtterance: `manual decrement: ${item.name}`,
      notes: `Decreased quantity to ${newQty}`,
    };
    setEvents((prev) => [...prev, evt]);
  };

  const handleRemoveItem = (item: MaterializedItem) => {
    playTick();
    const evt: SpeechEvent = {
      id: 'evt_rm_' + Date.now().toString(36),
      timestamp: Date.now(),
      type: 'REMOVE_ITEM',
      item: item.name,
      normalizedName: item.name,
      originalPhrase: `remove ${item.name}`,
      quantity: 0,
      unit: item.unit,
      category: item.category,
      aisle: item.aisle,
      estimatedPrice: item.estimatedPrice,
      confidence: 1.0,
      sourceUtterance: `manual remove: ${item.name}`,
    };
    setEvents((prev) => [...prev, evt]);
    showToast(`Removed ${item.name}`);
  };

  const handleSubstituteItem = (originalItem: MaterializedItem, substituteName: string) => {
    playCommitChime();
    const evt: SpeechEvent = {
      id: 'evt_sub_' + Date.now().toString(36),
      timestamp: Date.now(),
      type: 'SUBSTITUTE_ITEM',
      item: substituteName,
      normalizedName: substituteName,
      originalPhrase: `substitute ${originalItem.name} with ${substituteName}`,
      quantity: originalItem.quantity,
      unit: originalItem.unit,
      category: originalItem.category,
      aisle: originalItem.aisle,
      estimatedPrice: originalItem.estimatedPrice,
      confidence: 1.0,
      sourceUtterance: `manual substitute: ${originalItem.name} -> ${substituteName}`,
      substituteFor: originalItem.name,
    };
    setEvents((prev) => [...prev, evt]);
    showToast(`Substituted ${originalItem.name} with ${substituteName}`);
  };

  const handleAddCatalogItem = (catItem: GroceryItem) => {
    playCommitChime();
    const evt: SpeechEvent = {
      id: 'evt_cat_' + Date.now().toString(36),
      timestamp: Date.now(),
      type: 'ADD_ITEM',
      item: catItem.name,
      normalizedName: catItem.name,
      originalPhrase: catItem.name,
      quantity: 1,
      unit: catItem.unit,
      category: catItem.category,
      aisle: catItem.aisle,
      estimatedPrice: catItem.price,
      confidence: 1.0,
      sourceUtterance: `catalog add: ${catItem.name}`,
    };
    setEvents((prev) => [...prev, evt]);
    showToast(`Added ${catItem.name} to list`);
  };

  const handleUndoLast = () => {
    if (events.length === 0) return;
    playTick();
    setEvents((prev) => prev.slice(0, prev.length - 1));
    showToast('Reverted last event in log');
  };

  const handleResetDemo = () => {
    playCommitChime();
    setEvents(INITIAL_SEED_EVENTS);
    setTimeTravelIndex(-1);
    showToast('Reset to sample Indian grocery event stream');
  };

  const handleClearHistory = () => {
    playTick();
    setEvents([]);
    setTimeTravelIndex(-1);
    setIsEventDrawerOpen(false);
    showToast('Cleared all historical events');
  };

  const handleSelectDisambiguation = (option: DisambiguationOption) => {
    playCommitChime();
    const evt: SpeechEvent = {
      id: 'evt_dis_' + Date.now().toString(36),
      timestamp: Date.now(),
      type: 'ADD_ITEM',
      item: option.item,
      normalizedName: option.item,
      originalPhrase: option.item,
      quantity: 1,
      unit: option.unit,
      category: option.category,
      aisle: 1,
      estimatedPrice: option.price,
      confidence: 1.0,
      sourceUtterance: `disambiguation pick: ${option.item}`,
    };
    setEvents((prev) => [...prev, evt]);
    setDisambiguationOptions(null);
    showToast(`Added: ${option.item}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500/30">
      {/* Top Application Header */}
      <Header
        mode={mode}
        onModeChange={(newMode) => {
          setMode(newMode);
          if (newMode === 'store' && ttsEnabled) {
            speak('Entering Store Mode. Hands-free voice loop active.');
          }
        }}
        eventCount={events.length}
        onToggleEventDrawer={() => setIsEventDrawerOpen(true)}
        items={materializedItems}
        onResetDemo={handleResetDemo}
        ttsEnabled={ttsEnabled}
        onToggleTts={() => setTtsEnabled(!ttsEnabled)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6">
        {mode === 'kitchen' ? (
          <KitchenView
            items={materializedItems}
            suggestions={suggestions}
            onToggleCheck={handleToggleCheck}
            onIncrementQty={handleIncrementQty}
            onDecrementQty={handleDecrementQty}
            onRemoveItem={handleRemoveItem}
            onSubstituteItem={handleSubstituteItem}
            onAddCatalogItem={handleAddCatalogItem}
            onClearList={() => processUtterance('clear list', false)}
            onUndoLast={handleUndoLast}
            canUndo={events.length > 0}
          />
        ) : (
          <StoreView
            items={materializedItems}
            onToggleCheck={handleToggleCheck}
            onSubstituteItem={handleSubstituteItem}
            playCheckDing={playCheckDing}
            playTick={playTick}
            ttsEnabled={ttsEnabled}
            onToggleTts={() => setTtsEnabled(!ttsEnabled)}
            speak={speak}
          />
        )}
      </main>

      {/* Disambiguation Quick Pick Strip (if triggered) */}
      {disambiguationOptions && (
        <div className="fixed bottom-24 left-0 right-0 z-40 px-4">
          <DisambiguationStrip
            options={disambiguationOptions}
            onSelectOption={handleSelectDisambiguation}
            onDismiss={() => setDisambiguationOptions(null)}
          />
        </div>
      )}

      {/* Toast Feedback Notification */}
      {feedbackToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-emerald-950/90 border border-emerald-500/40 rounded-2xl shadow-xl shadow-emerald-500/10 text-xs text-emerald-200 backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <span className="font-bold">{feedbackToast.message}</span>
            {feedbackToast.sub && (
              <span className="text-slate-300 ml-1.5 font-normal">
                {feedbackToast.sub}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Modern Collapsible / Extendable Floating Voice Dock */}
      <ExpandableVoiceDock
        isListening={isListening}
        onToggleMic={handleToggleMic}
        interimTranscript={interimTranscript}
        hasSpeechSupport={hasSpeechSupport}
        onProcessUtterance={(text) => processUtterance(text, false)}
      />

      {/* Time-Travel Event Stream Inspector Drawer */}
      <TimeTravelDrawer
        isOpen={isEventDrawerOpen}
        onClose={() => setIsEventDrawerOpen(false)}
        events={events}
        timeTravelIndex={timeTravelIndex}
        onTimeTravelChange={(idx) => setTimeTravelIndex(idx)}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}

export default App;

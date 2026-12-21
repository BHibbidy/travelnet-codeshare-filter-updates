// ==UserScript==
// @name         TravelNet Flight & Codeshare Filter
// @namespace    https://github.com/BHibbidy/travelnet-codeshare-filter-updates
// @version      1.9
// @description  Filter partner codeshares, negative availability, and departure/arrival times on TravelNet, with automatic system-following dark mode.
// @author       Brian Hibberd
// @match        *://oldtravel.delta.com/*
// @match        *://fly.alaskasworld.com/*
// @run-at       document-start
// @grant        none
// @updateURL    https://raw.githubusercontent.com/BHibbidy/travelnet-codeshare-filter-updates/main/travelnet_filter.user.js
// @downloadURL  https://raw.githubusercontent.com/BHibbidy/travelnet-codeshare-filter-updates/main/travelnet_filter.user.js
// ==/UserScript==

(function() {
  'use strict';

  const target = document.head || document.documentElement;

  // Inject TravelNet Filter CSS styles
  const css = '/* TravelNet Filter Indicator & Controls */\n\n/* ── Floating Mobile Toggle Button & Badge ───────────────────────────────── */\n\n#tn-codeshare-container {\n  position: fixed !important;\n  bottom: 24px !important;\n  right: 20px !important;\n  z-index: 2147483647 !important; /* stay above page elements and modals */\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: center !important;\n  gap: 6px !important;\n  user-select: none !important;\n  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;\n  pointer-events: none !important;\n  margin: 0 !important;\n  padding: 0 !important;\n  border: none !important;\n  background: transparent !important;\n  width: 50px !important;\n  height: auto !important;\n  max-width: 50px !important;\n}\n\n/* Badge displayed above the toggle button on mobile */\n#tn-codeshare-badge {\n  display: none;\n  background-color: #2e7d32 !important;\n  color: #ffffff !important;\n  font-size: 11px !important;\n  font-weight: 700 !important;\n  line-height: 1 !important;\n  padding: 4px 9px !important;\n  border-radius: 12px !important;\n  white-space: nowrap !important;\n  letter-spacing: 0.3px !important;\n  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35) !important;\n  pointer-events: none !important;\n  animation: tnBadgeFadeIn 0.2s ease-out !important;\n}\n\n@keyframes tnBadgeFadeIn {\n  from {\n    opacity: 0;\n    transform: translateY(4px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n/* Circular floating toggle button with filter funnel icon */\n#tn-codeshare-toggle {\n  width: 50px !important;\n  height: 50px !important;\n  min-width: 50px !important;\n  max-width: 50px !important;\n  min-height: 50px !important;\n  max-height: 50px !important;\n  box-sizing: border-box !important;\n  padding: 0 !important;\n  margin: 0 !important;\n  border: none !important;\n  border-radius: 50% !important;\n  cursor: pointer !important;\n  pointer-events: auto !important;\n  background-color: #6b7280 !important; /* Gray when no filter is applied */\n  color: #ffffff !important;\n  display: flex !important;\n  align-items: center !important;\n  justify-content: center !important;\n  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35) !important;\n  transition: background-color 0.2s ease, transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1) !important;\n  touch-action: manipulation !important;\n  -webkit-tap-highlight-color: transparent !important;\n  overflow: hidden !important;\n  flex-shrink: 0 !important;\n}\n\n/* Green when any filter is active */\n#tn-codeshare-toggle.active {\n  background-color: #2e7d32 !important;\n}\n\n#tn-codeshare-toggle:hover {\n  transform: scale(1.08);\n}\n\n#tn-codeshare-toggle:active {\n  transform: scale(0.94);\n}\n\n#tn-codeshare-toggle svg {\n  width: 24px !important;\n  height: 24px !important;\n  min-width: 24px !important;\n  max-width: 24px !important;\n  min-height: 24px !important;\n  max-height: 24px !important;\n  box-sizing: border-box !important;\n  display: block !important;\n  pointer-events: none !important;\n  margin: auto !important;\n  padding: 0 !important;\n  stroke: #ffffff !important;\n  fill: none !important;\n  flex-shrink: 0 !important;\n}\n\n/* ── Inline Desktop Filter Bar ────────────────────────────────────────────── */\n\n#tn-filter-bar {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  background: transparent;\n  border: none;\n  padding: 4px 0 6px 0;\n  margin: 4px 0 6px 0;\n  box-sizing: border-box;\n  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;\n  font-size: 12px;\n  color: #333333;\n}\n\n.tn-filter-row {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 12px;\n}\n\n#tn-filter-bar .tn-filter-title {\n  font-weight: 700;\n  color: #0b2341;\n  text-transform: uppercase;\n  font-size: 11px;\n  letter-spacing: 0.5px;\n  margin-bottom: 2px;\n}\n\n#tn-filter-bar .tn-filter-option {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  cursor: pointer;\n  user-select: none;\n  font-size: 12px;\n  color: #222222;\n}\n\n#tn-filter-bar .tn-filter-label-fixed {\n  min-width: 95px;\n}\n\n#tn-filter-bar .tn-filter-option input[type="checkbox"] {\n  cursor: pointer;\n  margin: 0;\n  width: 14px;\n  height: 14px;\n  accent-color: #003366;\n}\n\n#tn-filter-bar .tn-filter-badge {\n  display: inline-block;\n  background-color: #2e7d32;\n  color: #ffffff;\n  font-size: 10px;\n  font-weight: 700;\n  padding: 1px 7px;\n  border-radius: 10px;\n  line-height: 1.3;\n  letter-spacing: 0.2px;\n}\n\n/* ── Dual-Range Sliders for Departure & Arrival Times ─────────────────────── */\n\n.tn-time-display {\n  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;\n  font-size: 11px;\n  font-weight: 600;\n  color: #1a1a1a;\n  min-width: 135px;\n  white-space: nowrap;\n}\n\n.tn-slider-wrapper {\n  position: relative;\n  width: 240px;\n  height: 20px;\n  display: inline-flex;\n  align-items: center;\n}\n\n.tn-slider-track-bg {\n  position: absolute;\n  left: 0;\n  right: 0;\n  height: 4px;\n  background-color: #cbd5e1;\n  border-radius: 2px;\n  pointer-events: none;\n}\n\n.tn-slider-track-highlight {\n  position: absolute;\n  height: 4px;\n  background-color: #003366;\n  border-radius: 2px;\n  pointer-events: none;\n}\n\n.tn-slider-wrapper input[type="range"] {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 100%;\n  height: 100%;\n  margin: 0;\n  padding: 0;\n  pointer-events: none;\n  -webkit-appearance: none;\n  appearance: none;\n  background: transparent;\n  border: none;\n  outline: none;\n  z-index: 2;\n}\n\n/* Firefox thumb styling */\n.tn-slider-wrapper input[type="range"]::-moz-range-thumb {\n  pointer-events: auto;\n  width: 15px;\n  height: 15px;\n  border-radius: 50%;\n  background-color: #003366;\n  border: 2px solid #ffffff;\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);\n  cursor: grab;\n  transition: transform 0.1s ease;\n}\n\n.tn-slider-wrapper input[type="range"]::-moz-range-thumb:hover {\n  transform: scale(1.2);\n}\n\n.tn-slider-wrapper input[type="range"]::-moz-range-thumb:active {\n  cursor: grabbing;\n  background-color: #0b2341;\n}\n\n.tn-slider-wrapper input[type="range"]::-moz-range-track {\n  background: transparent;\n  border: none;\n}\n\n/* WebKit thumb styling (Chrome / Safari / Edge) */\n.tn-slider-wrapper input[type="range"]::-webkit-slider-thumb {\n  pointer-events: auto;\n  -webkit-appearance: none;\n  width: 15px;\n  height: 15px;\n  border-radius: 50%;\n  background-color: #003366;\n  border: 2px solid #ffffff;\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);\n  cursor: grab;\n  transition: transform 0.1s ease;\n}\n\n.tn-slider-wrapper input[type="range"]::-webkit-slider-thumb:hover {\n  transform: scale(1.2);\n}\n\n.tn-slider-wrapper input[type="range"]::-webkit-slider-thumb:active {\n  cursor: grabbing;\n  background-color: #0b2341;\n}\n\n/* ── Mobile Popup Modal ──────────────────────────────────────────────────── */\n\n#tn-filter-bar.tn-mobile-modal {\n  position: fixed !important;\n  bottom: 84px !important;\n  right: 16px !important;\n  width: 320px !important;\n  max-width: calc(100vw - 32px) !important;\n  max-height: calc(100vh - 120px) !important;\n  box-sizing: border-box !important;\n  overflow-y: auto !important;\n  background: #ffffff !important;\n  background-color: #ffffff !important;\n  border: 1px solid #d1d5db !important;\n  border-radius: 12px !important;\n  padding: 14px 16px !important;\n  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.35) !important;\n  z-index: 2147483646 !important; /* below floating toggle button (2147483647) */\n  pointer-events: auto !important;\n  gap: 10px !important;\n  animation: tnModalFadeIn 0.18s ease-out !important;\n}\n\n@keyframes tnModalFadeIn {\n  from {\n    opacity: 0;\n    transform: translateY(6px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n#tn-filter-bar.tn-mobile-modal .tn-slider-wrapper {\n  width: 100% !important;\n  max-width: 200px !important;\n}\n\n#tn-filter-bar input[type="checkbox"] {\n  display: inline-block !important;\n  visibility: visible !important;\n  opacity: 1 !important;\n  position: static !important;\n  cursor: pointer !important;\n  margin: 0 !important;\n  padding: 0 !important;\n  width: 15px !important;\n  height: 15px !important;\n  min-width: 15px !important;\n  min-height: 15px !important;\n  accent-color: #003366 !important;\n  clip: auto !important;\n  -webkit-appearance: checkbox !important;\n  appearance: checkbox !important;\n}\n\n/* ── Quick List (Desktop Search Shortcut) ─────────────────────────────────── */\n\n#tn-quick-list-container {\n  display: block;\n  margin: 6px 0 10px 0;\n  padding: 0;\n  font-family: Arial, Helvetica, sans-serif;\n  box-sizing: border-box;\n  clear: both;\n}\n\n.tn-quick-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  margin-bottom: 6px;\n}\n\n.tn-quick-row-label {\n  display: inline-block;\n  min-width: 76px;\n  font-family: Arial, Helvetica, sans-serif;\n  font-size: 11px;\n  font-weight: bold;\n  color: #333333;\n  user-select: none;\n}\n\n.tn-quick-buttons-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  margin-bottom: 5px;\n}\n\n.tn-quick-btn {\n  display: inline-flex !important;\n  align-items: center !important;\n  justify-content: center !important;\n  background-color: #ba1c21 !important; /* Delta Red matching Search & Clear All */\n  color: #ffffff !important;\n  font-family: Arial, Helvetica, sans-serif !important;\n  font-size: 11px !important;\n  font-weight: bold !important;\n  padding: 4px 14px !important;\n  border: 1px solid #991419 !important;\n  border-radius: 3px !important;\n  cursor: pointer !important;\n  text-decoration: none !important;\n  line-height: 1.4 !important;\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15) !important;\n  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.1s ease !important;\n  user-select: none !important;\n  -webkit-appearance: none !important;\n  appearance: none !important;\n  width: auto !important;\n  margin: 0 !important;\n}\n\n.tn-quick-btn:hover {\n  background-color: #991419 !important;\n  color: #ffffff !important;\n  text-decoration: none !important;\n}\n\n.tn-quick-btn:active {\n  background-color: #7a1014 !important;\n  transform: translateY(1px) !important;\n}\n\n/* Tomorrow button variant: white background with red text */\n.tn-quick-btn-tomorrow {\n  background-color: #ffffff !important;\n  color: #ba1c21 !important;\n  border: 1px solid #ba1c21 !important;\n}\n\n.tn-quick-btn-tomorrow:hover {\n  background-color: #fdf2f2 !important;\n  color: #991419 !important;\n  border-color: #991419 !important;\n}\n\n.tn-quick-btn-tomorrow:active {\n  background-color: #fae4e5 !important;\n  transform: translateY(1px) !important;\n}\n\n.tn-quick-link-row {\n  margin: 3px 0;\n  font-size: 11px;\n}\n\n.tn-quick-link {\n  color: #003366 !important;\n  font-size: 11px;\n  font-family: Arial, Helvetica, sans-serif;\n  text-decoration: underline !important;\n  cursor: pointer;\n  background: none;\n  border: none;\n  padding: 0;\n  font-weight: 600;\n}\n\n.tn-quick-link:hover {\n  color: #ba1c21 !important;\n}\n\n.tn-quick-choose-btn {\n  padding: 6px 14px !important;\n  font-size: 12px !important;\n  font-weight: 700 !important;\n  letter-spacing: 0.2px !important;\n}\n\n.tn-quick-form-card {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  margin-top: 6px;\n  padding: 6px 12px;\n  background-color: #f4f4f4;\n  border: 1px solid #cccccc;\n  border-radius: 4px;\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);\n  font-size: 12px;\n  font-family: Arial, Helvetica, sans-serif;\n  flex-wrap: wrap;\n}\n\n.tn-quick-form-card label {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-weight: bold;\n  color: #333333;\n}\n\n.tn-quick-form-card input.inputTextCaps {\n  width: 44px;\n  padding: 2px 4px;\n  text-align: center;\n  font-weight: bold;\n  font-size: 12px;\n  text-transform: uppercase;\n  border: 1px solid #7f9db9;\n}\n\n.tn-quick-form-card input.inputTextCaps:focus {\n  outline: none;\n  border-color: #ba1c21;\n  box-shadow: 0 0 3px rgba(186, 28, 33, 0.5);\n}\n\n.tn-quick-btn-save {\n  background-color: #2e7d32;\n  color: #ffffff !important;\n  font-family: Arial, Helvetica, sans-serif;\n  font-size: 11px;\n  font-weight: bold;\n  padding: 3px 10px;\n  border: 1px solid #1b5e20;\n  border-radius: 3px;\n  cursor: pointer;\n  transition: background-color 0.15s ease;\n}\n\n.tn-quick-btn-save:hover {\n  background-color: #1b5e20;\n}\n\n.tn-quick-btn-delete {\n  background-color: #c62828;\n  color: #ffffff !important;\n  font-family: Arial, Helvetica, sans-serif;\n  font-size: 11px;\n  font-weight: bold;\n  padding: 3px 10px;\n  border: 1px solid #b71c1c;\n  border-radius: 3px;\n  cursor: pointer;\n  transition: background-color 0.15s ease;\n}\n\n.tn-quick-btn-delete:hover {\n  background-color: #b71c1c;\n}\n\n.tn-quick-btn-cancel {\n  background-color: #757575;\n  color: #ffffff !important;\n  font-family: Arial, Helvetica, sans-serif;\n  font-size: 11px;\n  font-weight: normal;\n  padding: 3px 10px;\n  border: 1px solid #616161;\n  border-radius: 3px;\n  cursor: pointer;\n  transition: background-color 0.15s ease;\n}\n\n.tn-quick-btn-cancel:hover {\n  background-color: #616161;\n}\n\n.tn-quick-error-msg {\n  color: #d32f2f;\n  font-size: 11px;\n  font-weight: bold;\n  margin-left: 6px;\n}\n\n/* ── Mobile-Specific Quick List Styling ──────────────────────────────────── */\n\n#tn-quick-list-container.tn-quick-mobile {\n  margin: 10px 0 14px 0 !important;\n  padding: 10px 12px !important;\n  background-color: #ffffff !important;\n  border: 1px solid #d1d5db !important;\n  border-radius: 8px !important;\n  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08) !important;\n  box-sizing: border-box !important;\n  width: 100% !important;\n  clear: both !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-row {\n  display: flex !important;\n  align-items: center !important;\n  flex-wrap: wrap !important;\n  gap: 8px !important;\n  margin-bottom: 8px !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-row-label {\n  min-width: 68px !important;\n  font-size: 12px !important;\n  font-weight: 700 !important;\n  color: #1f2937 !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-btn {\n  padding: 6px 12px !important;\n  font-size: 12px !important;\n  border-radius: 4px !important;\n  min-height: 32px !important;\n  touch-action: manipulation !important;\n  flex: 0 1 auto !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-link-row {\n  margin-top: 4px !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-link {\n  font-size: 12px !important;\n  padding: 4px 0 !important;\n  display: inline-block !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-form-card {\n  width: 100% !important;\n  box-sizing: border-box !important;\n  padding: 10px !important;\n  gap: 10px !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-form-card label {\n  font-size: 13px !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-form-card input.inputTextCaps {\n  width: 52px !important;\n  height: 28px !important;\n  font-size: 13px !important;\n}\n\n#tn-quick-list-container.tn-quick-mobile .tn-quick-btn-save,\n#tn-quick-list-container.tn-quick-mobile .tn-quick-btn-delete,\n#tn-quick-list-container.tn-quick-mobile .tn-quick-btn-cancel {\n  padding: 6px 12px !important;\n  font-size: 12px !important;\n  min-height: 30px !important;\n}\n\n/* ── Alaska FLY Homepage Quick List Styling ─────────────────────────────── */\n\n#tn-quick-list-container.tn-quick-fly {\n  margin: 0 !important;\n  padding: 10px 12px 8px 12px !important;\n  border-bottom: 1px solid #cbcbcb !important;\n  background: transparent !important;\n  width: 100% !important;\n  box-sizing: border-box !important;\n  font-family: "AS Circular", "Helvetica Neue", Arial, sans-serif !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-row {\n  display: flex !important;\n  align-items: center !important;\n  flex-wrap: nowrap !important;\n  gap: 6px !important;\n  margin-bottom: 6px !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-row-label {\n  min-width: 64px !important;\n  font-size: 11px !important;\n  font-weight: 700 !important;\n  color: #02426D !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-btn {\n  background-color: #02426D !important;\n  color: #ffffff !important;\n  border: 1px solid #02426D !important;\n  border-radius: 4px !important;\n  padding: 4px 10px !important;\n  font-size: 11px !important;\n  white-space: nowrap !important;\n  flex-shrink: 0 !important;\n  font-family: "AS Circular", "Helvetica Neue", Arial, sans-serif !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-btn:hover {\n  background-color: #013152 !important;\n  border-color: #013152 !important;\n  color: #ffffff !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-btn:active {\n  background-color: #01253e !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-btn-tomorrow {\n  background-color: #ffffff !important;\n  color: #02426D !important;\n  border: 1px solid #02426D !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-btn-tomorrow:hover {\n  background-color: #eef5fa !important;\n  color: #013152 !important;\n  border-color: #013152 !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-btn-tomorrow:active {\n  background-color: #dcebf5 !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-link {\n  color: #02426D !important;\n  font-size: 12px !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-link:hover {\n  color: #013152 !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-form-card {\n  display: flex !important;\n  flex-wrap: wrap !important;\n  align-items: center !important;\n  gap: 8px 10px !important;\n  width: 100% !important;\n  box-sizing: border-box !important;\n  background-color: #f4f7fa !important;\n  border-color: #b8cadb !important;\n  padding: 8px 10px !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-form-card label {\n  display: inline-flex !important;\n  align-items: center !important;\n  justify-content: space-between !important;\n  width: auto !important;\n  min-width: 128px !important;\n  margin: 0 !important;\n  gap: 6px !important;\n  font-size: 12px !important;\n  font-weight: 700 !important;\n  color: #02426D !important;\n  white-space: nowrap !important;\n}\n\n#tn-quick-list-container.tn-quick-fly .tn-quick-form-card input.inputTextCaps {\n  display: inline-block !important;\n  width: 52px !important;\n  height: 28px !important;\n  margin: 0 !important;\n  padding: 2px 4px !important;\n  font-size: 12px !important;\n  border: 1px solid #02426D !important;\n  color: #02426D !important;\n  background-color: #ffffff !important;\n  box-sizing: border-box !important;\n}\n\n/* ── Desktop Sortable Table Headers & Table Width ────────────────────────── */\n\n#results {\n  width: fit-content !important;\n  max-width: none !important;\n}\n\n#results table.resultsTop,\n#results table.resultsBar {\n  width: 100% !important;\n  max-width: none !important;\n}\n\n#searchTableScrollFixed {\n  width: fit-content !important;\n  max-width: none !important;\n}\n\n#flightsOut,\n#flightsIn {\n  width: auto !important;\n}\n\nth.tn-sortable-th {\n  cursor: pointer !important;\n  user-select: none !important;\n  color: #003366 !important;\n  text-decoration: underline dotted rgba(0, 51, 102, 0.45) !important;\n  text-underline-offset: 2px !important;\n  transition: background-color 0.15s ease, color 0.15s ease !important;\n  white-space: normal !important;\n}\n\nth.tn-sortable-th:hover {\n  background-color: #dce8f5 !important;\n  color: #ba1c21 !important;\n  text-decoration-color: #ba1c21 !important;\n}\n\nth.tn-sortable-th.tn-sort-active {\n  background-color: #cfe0f3 !important;\n  color: #002244 !important;\n  text-decoration: none !important;\n}\n\n.tn-sort-indicator {\n  display: inline-block !important;\n  margin-left: 3px !important;\n  font-size: 9px !important;\n  line-height: 1 !important;\n  vertical-align: middle !important;\n  opacity: 0.55 !important;\n  text-decoration: none !important;\n}\n\nth.tn-sortable-th:hover .tn-sort-indicator {\n  opacity: 0.9 !important;\n}\n\nth.tn-sortable-th.tn-sort-active .tn-sort-indicator {\n  opacity: 1 !important;\n  color: #ba1c21 !important;\n}\n\n/* ── Mobile Sortable Table Headers ───────────────────────────────────────── */\n\n.tn-mobile-sort-btn {\n  display: inline-block !important;\n  cursor: pointer !important;\n  user-select: none !important;\n  color: #003366 !important;\n  text-decoration: underline dotted rgba(0, 51, 102, 0.5) !important;\n  text-underline-offset: 2px !important;\n  padding: 2px 4px !important;\n  border-radius: 3px !important;\n  touch-action: manipulation !important;\n  -webkit-tap-highlight-color: transparent !important;\n  transition: background-color 0.15s ease, color 0.15s ease !important;\n}\n\n.tn-mobile-sort-btn.tn-sort-active {\n  background-color: #cfe0f3 !important;\n  color: #002244 !important;\n  text-decoration: none !important;\n}\n\n.tn-mobile-sort-btn.tn-sort-active .tn-sort-indicator {\n  opacity: 1 !important;\n  color: #ba1c21 !important;\n}\n\n.tn-mobile-sort-sep {\n  color: #555555 !important;\n  font-weight: normal !important;\n  user-select: none !important;\n}\n';
  const style = document.createElement('style');
  style.id = 'travelnet-filter-styles';
  style.textContent = css;
  target.appendChild(style);

  // Inject automatic system-following dark mode for TravelNet only
  if (location.hostname.includes('oldtravel.delta.com')) {
    const darkCss = '/* TravelNet Automatic System-Following Dark Mode (oldtravel.delta.com) */\n/* Loaded at document_start to prevent white flash in dark mode.        */\n/* Every rule is scoped to prefers-color-scheme: dark so light mode is  */\n/* completely untouched.                                                */\n\n@media (prefers-color-scheme: dark) {\n  /* ── 1. Root & Base Elements (all oldtravel.delta.com pages) ─────────── */\n\n  :root,\n  html {\n    color-scheme: dark !important;\n    background-color: #0d1117 !important;\n    color: #d4dbe4 !important;\n  }\n\n  body {\n    background-color: #0d1117 !important;\n    color: #d4dbe4 !important;\n  }\n\n  h1, h2, h3, h4, h5, h6,\n  p, li, dt, dd, label, legend, caption {\n    color: #d4dbe4 !important;\n  }\n\n  fieldset {\n    border-color: #273244 !important;\n    color: #d4dbe4 !important;\n  }\n\n  a,\n  a:link {\n    color: #7cb7f5 !important;\n  }\n\n  a:visited {\n    color: #9b95e8 !important;\n  }\n\n  a:hover,\n  a:active {\n    color: #a3cdf9 !important;\n  }\n\n  input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([id^="tn-"]):not([class*="tn-"]),\n  select:not([id^="tn-"]):not([class*="tn-"]),\n  textarea:not([id^="tn-"]):not([class*="tn-"]) {\n    background-color: #10151e !important;\n    color: #d6dce5 !important;\n    border: 1px solid #303d52 !important;\n  }\n\n  input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([id^="tn-"]):not([class*="tn-"]):focus,\n  select:not([id^="tn-"]):not([class*="tn-"]):focus,\n  textarea:not([id^="tn-"]):not([class*="tn-"]):focus {\n    border-color: #5c9ce6 !important;\n    outline-color: #5c9ce6 !important;\n  }\n\n  input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"]):not([type="button"]):not([type="reset"]):disabled,\n  select:disabled,\n  textarea:disabled {\n    background-color: #141923 !important;\n    color: #6f7d91 !important;\n    border-color: #242e3f !important;\n  }\n\n  input[type="submit"]:not([id^="tn-"]):not([class*="tn-"]),\n  input[type="button"]:not([id^="tn-"]):not([class*="tn-"]),\n  input[type="reset"]:not([id^="tn-"]):not([class*="tn-"]),\n  button:not([id^="tn-"]):not([class*="tn-"]) {\n    background-color: #1e293b !important;\n    color: #d6dce5 !important;\n    border: 1px solid #33435c !important;\n    background-image: none !important;\n  }\n\n  input[type="submit"]:not([id^="tn-"]):not([class*="tn-"]):hover,\n  input[type="button"]:not([id^="tn-"]):not([class*="tn-"]):hover,\n  input[type="reset"]:not([id^="tn-"]):not([class*="tn-"]):hover,\n  button:not([id^="tn-"]):not([class*="tn-"]):hover {\n    background-color: #29364d !important;\n    color: #eef3f9 !important;\n  }\n\n  hr {\n    border-color: #273244 !important;\n    background-color: #273244 !important;\n    color: #273244 !important;\n  }\n\n  /* Defensive overrides for legacy HTML attributes & inline light styles */\n  [bgcolor="#ffffff" i],\n  [bgcolor="white" i],\n  [bgcolor="#eeeeee" i],\n  [bgcolor="#dddddd" i],\n  [bgcolor="#f4f4f4" i],\n  [bgcolor="#cccccc" i] {\n    background-color: #141923 !important;\n    color: #d4dbe4 !important;\n  }\n\n  [style*="background-color: #fff" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background-color:#fff" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background-color: white" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background-color: #ddd" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background-color:#ddd" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background-color: #eee" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background-color:#eee" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background-color: #f" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background-color:#f" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background: #fff" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="background: white" i]:not([id^="tn-"]):not([class*="tn-"]) {\n    background-color: #141923 !important;\n  }\n\n  [style*="color: #000" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="color:#000" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="color: black" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="color: #333" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="color:#333" i]:not([id^="tn-"]):not([class*="tn-"]) {\n    color: #d4dbe4 !important;\n  }\n\n  [style*="color: #FF0000" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="color:#FF0000" i]:not([id^="tn-"]):not([class*="tn-"]),\n  [style*="color: red" i]:not([id^="tn-"]):not([class*="tn-"]),\n  font[color="red" i] {\n    color: #f48b94 !important;\n  }\n\n  /* ── 2. Desktop TravelNet (oldtravel.delta.com/TravelNet/*) ──────────── */\n\n  #containerPage,\n  #content,\n  body.singleColumn {\n    background-color: #0d1117 !important;\n    color: #d4dbe4 !important;\n  }\n\n  #header,\n  table.topMenu,\n  table.bannerLogo,\n  .footer {\n    background-color: #0a1728 !important;\n    color: #cfd8e3 !important;\n    border-color: #20314a !important;\n  }\n\n  .topMenu a,\n  .globalLinks a,\n  .footer a {\n    color: #8ec5fc !important;\n  }\n\n  .navMenuBox,\n  #menuwrapper,\n  #p7menubar {\n    background-color: #111d2e !important;\n    border-color: #22324a !important;\n  }\n\n  #p7menubar li a,\n  #p7menubar a.trigger {\n    background-color: #132238 !important;\n    color: #d4dbe4 !important;\n    border-color: #243652 !important;\n  }\n\n  #p7menubar li a:hover,\n  #p7menubar li.p7hvr a {\n    background-color: #1c3252 !important;\n    color: #eef3f9 !important;\n  }\n\n  #p7menubar li ul {\n    background-color: #141c29 !important;\n    border: 1px solid #2b3a52 !important;\n    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.65) !important;\n  }\n\n  #p7menubar li ul li a {\n    background-color: #141c29 !important;\n    color: #d4dbe4 !important;\n  }\n\n  #p7menubar li ul li a:hover {\n    background-color: #1f2e45 !important;\n    color: #eef3f9 !important;\n  }\n\n  #pageTitle,\n  .pageSubTitle,\n  .pageTitleSub,\n  .resultsTitle {\n    color: #e2e8f0 !important;\n  }\n\n  .advisoryBox {\n    background-color: #2a1419 !important;\n    border-color: #7f2936 !important;\n    color: #f4c6ca !important;\n  }\n\n  .advisoryBox h2 {\n    color: #f48b94 !important;\n  }\n\n  .errorMessage,\n  .required,\n  .mandatory {\n    color: #f48b94 !important;\n  }\n\n  /* Generic desktop tables (subpages like Itinerary, Passengers, Additional Info, etc.) */\n  #containerPage table:where(:not(.topMenu):not(.bannerLogo):not(.popupBanner):not(.resultsTop):not(.resultsBar):not(.formTable)),\n  #content table:where(:not(.resultsTop):not(.resultsBar):not(.formTable)) {\n    background-color: #273244 !important;\n    border-color: #2b384d !important;\n    color: #d4dbe4 !important;\n  }\n\n  #containerPage table:where(:not(.topMenu):not(.bannerLogo):not(.popupBanner):not(.resultsTop)) th,\n  #content table:where(:not(.resultsTop)) th {\n    background-color: #172336 !important;\n    color: #d8dee9 !important;\n    border-color: #29384f !important;\n    background-image: none !important;\n  }\n\n  #containerPage table:where(:not(.topMenu):not(.bannerLogo):not(.popupBanner):not(.resultsTop):not(.resultsBar):not(.formTable)) td,\n  #content table:where(:not(.resultsTop):not(.resultsBar):not(.formTable)) td {\n    background-color: #151b26 !important;\n    color: #d4dbe4 !important;\n    border-color: #273244 !important;\n  }\n\n  #containerPage table:where(:not(.topMenu):not(.bannerLogo):not(.popupBanner):not(.resultsTop):not(.resultsBar):not(.formTable):not(#flightsOut):not(#flightsIn)) tbody tr:nth-child(even) td,\n  #content table:where(:not(.resultsTop):not(.resultsBar):not(.formTable):not(#flightsOut):not(#flightsIn)) tbody tr:nth-child(even) td {\n    background-color: #1a212e !important;\n  }\n\n  .formContainer,\n  .formContent,\n  .formTable,\n  .formTable td {\n    background-color: #141923 !important;\n    color: #d4dbe4 !important;\n    border-color: #273244 !important;\n  }\n\n  .formContent > table > tbody > tr > td > div,\n  .formTable td > div {\n    border-color: #2b384d !important;\n  }\n\n  .label {\n    color: #cfd8e3 !important;\n  }\n\n  .notes,\n  .searchNotes {\n    color: #9eaec2 !important;\n  }\n\n  a.functionLink {\n    color: #7cb7f5 !important;\n  }\n\n  a.functionLink:hover {\n    color: #a3cdf9 !important;\n  }\n\n  a.buttonLink,\n  .buttonLink {\n    background-color: #9b2032 !important;\n    color: #f0f3f7 !important;\n    border-color: #7c1827 !important;\n    background-image: none !important;\n  }\n\n  a.buttonLink:hover,\n  .buttonLink:hover {\n    background-color: #b0263a !important;\n    color: #f0f3f7 !important;\n  }\n\n  a.buttonLink:active,\n  .buttonLink:active {\n    background-color: #7d1726 !important;\n  }\n\n  #results table.resultsTop,\n  #results table.resultsTop td {\n    background: transparent !important;\n    border-color: transparent !important;\n    color: #d4dbe4 !important;\n  }\n\n  #results table.resultsBar,\n  table.resultsBar td {\n    background-color: #172336 !important;\n    color: #d8dee9 !important;\n    border-color: #29384f !important;\n  }\n\n  #searchTableScrollFixed {\n    background-color: #0d1117 !important;\n    border-color: #273244 !important;\n  }\n\n  /* cellspacing="1px" exposes the table\'s background color as gridlines */\n  #flightsOut,\n  #flightsIn {\n    background-color: #273244 !important;\n  }\n\n  #flightsOut thead th,\n  #flightsIn thead th,\n  table.results th {\n    background-color: #172336 !important;\n    color: #d8dee9 !important;\n    border-color: #29384f !important;\n  }\n\n  #flightsOut tbody td,\n  #flightsIn tbody td {\n    color: #d4dbe4 !important;\n  }\n\n  #content tr.rowColor1,\n  #content tr.rowColor1 td,\n  #content tr.rowColor1Search,\n  #content tr.rowColor1Search td,\n  tr.rowColor1,\n  tr.rowColor1Search,\n  tr.rowColor1Search td {\n    background-color: #151b26 !important;\n    color: #d4dbe4 !important;\n  }\n\n  #content tr.rowColor2,\n  #content tr.rowColor2 td,\n  tr.rowColor2,\n  tr.rowColor2 td {\n    background-color: #1c2432 !important;\n    color: #d4dbe4 !important;\n  }\n\n  #content tr.codeShareRow,\n  #content tr.codeShareRow td,\n  tr.codeShareRow,\n  tr.codeShareRow td {\n    background-color: #1c1b15 !important;\n    color: #c7cdd8 !important;\n  }\n\n  #content tr.codeShareRow.rowColor2,\n  #content tr.codeShareRow.rowColor2 td,\n  tr.codeShareRow.rowColor2,\n  tr.codeShareRow.rowColor2 td {\n    background-color: #222019 !important;\n  }\n\n  /* Override inline shadeRow(this) mouseover highlight */\n  #content #flightsOut tbody tr:hover,\n  #content #flightsOut tbody tr:hover td,\n  #content #flightsIn tbody tr:hover,\n  #content #flightsIn tbody tr:hover td,\n  #flightsOut tbody tr:hover,\n  #flightsOut tbody tr:hover td,\n  #flightsIn tbody tr:hover,\n  #flightsIn tbody tr:hover td {\n    background-color: #243146 !important;\n  }\n\n  /* Layered popups & airport picker */\n  #loadingSplash,\n  #popupSplash {\n    background-color: rgba(0, 0, 0, 0.72) !important;\n  }\n\n  .layeredPopup,\n  #layeredPopup,\n  #layeredPopup2,\n  #layeredAirportListPopup,\n  #layeredAdvisoryPopup,\n  #forward,\n  #forward2,\n  .searchPopContainer,\n  .applicationTabsContent {\n    background-color: #141923 !important;\n    color: #d4dbe4 !important;\n    border-color: #2b384d !important;\n  }\n\n  .layeredPopupHeader,\n  table.popupBanner,\n  table.popupBanner td {\n    background-color: #0a1728 !important;\n    color: #e2e8f0 !important;\n  }\n\n  .popupClose {\n    background-color: #9b2032 !important;\n    color: #f0f3f7 !important;\n  }\n\n  .contentTabs_3 ul {\n    border-color: #2b384d !important;\n  }\n\n  .contentTabs_3 ul li a {\n    background-color: #1a2232 !important;\n    color: #cfd8e3 !important;\n    border-color: #2b384d !important;\n  }\n\n  .contentTabs_3 ul li.active a {\n    background-color: #141923 !important;\n    color: #7cb7f5 !important;\n  }\n\n  /* Dynarch Desktop JSCalendar */\n  div.calendar {\n    background-color: #141923 !important;\n    color: #d4dbe4 !important;\n    border-color: #2b384d !important;\n    background-image: none !important;\n  }\n\n  .calendar table {\n    background-color: #141923 !important;\n    color: #d4dbe4 !important;\n    border-color: #2b384d !important;\n    background-image: none !important;\n  }\n\n  .calendar .button {\n    background-color: #1c2432 !important;\n    color: #cfd8e3 !important;\n    border-color: #2b384d !important;\n    background-image: none !important;\n  }\n\n  .calendar thead .title {\n    background-color: #0a1728 !important;\n    color: #e2e8f0 !important;\n    background-image: none !important;\n  }\n\n  .calendar thead .headrow {\n    background-color: #172336 !important;\n    color: #cfd8e3 !important;\n    background-image: none !important;\n  }\n\n  .calendar thead .daynames {\n    background-color: #1a2538 !important;\n    color: #cfd8e3 !important;\n    background-image: none !important;\n  }\n\n  .calendar thead .name {\n    color: #cfd8e3 !important;\n    border-color: #29384f !important;\n  }\n\n  .calendar thead .weekend {\n    color: #f48b94 !important;\n  }\n\n  .calendar tbody .day {\n    color: #d4dbe4 !important;\n  }\n\n  .calendar tbody .day.othermonth {\n    color: #6b788c !important;\n  }\n\n  .calendar tbody td.hilite {\n    background-color: #26344a !important;\n    color: #eef3f9 !important;\n    border-color: #4b658a !important;\n  }\n\n  .calendar tbody td.selected {\n    background-color: #264973 !important;\n    color: #eef3f9 !important;\n    border-color: #5c9ce6 !important;\n  }\n\n  .calendar tbody td.today {\n    color: #f3d98b !important;\n    font-weight: bold !important;\n  }\n\n  .calendar tfoot .ttip {\n    background-color: #0a1728 !important;\n    color: #cfd8e3 !important;\n    border-color: #29384f !important;\n    background-image: none !important;\n  }\n\n  .calendar .combo {\n    background-color: #141923 !important;\n    color: #d4dbe4 !important;\n    border-color: #2b384d !important;\n    background-image: none !important;\n  }\n\n  /* Invert small legacy GIF icons (leaving delta_logo*.gif untouched) */\n  img[src*="icon_city"],\n  img[src*="icon_calendar"],\n  img[src*="icon_email_dark"],\n  img[src*="icon_print_dark"],\n  img[src*="icon_list"],\n  img[src*="leftArrow"],\n  img[src*="rightArrow"],\n  img[src*="pointArrow"] {\n    filter: invert(0.9) hue-rotate(180deg) !important;\n  }\n\n  /* ── 3. Mobile TravelNet (oldtravel.delta.com/TravelNet/mobile/*) ────── */\n\n  html body .ui-mobile-viewport,\n  html body .ui-overlay-a,\n  html body .ui-overlay-b,\n  html body .ui-overlay-c,\n  html body .ui-page,\n  html body .ui-page-theme-a,\n  html body .ui-page-theme-b,\n  html body .ui-page-theme-c,\n  html body .ui-page-theme-a .ui-panel-wrapper,\n  html body .ui-content,\n  html body #showPrice {\n    background-color: #0d1117 !important;\n    color: #d4dbe4 !important;\n    text-shadow: none !important;\n    border-color: #273244 !important;\n  }\n\n  html body .ui-content h1,\n  html body #bookingconfirmationset div > h2,\n  html body .blue {\n    color: #8ec5fc !important;\n  }\n\n  html body .userppr,\n  html body .ui-header,\n  html body .ui-bar-a,\n  html body .ui-page-theme-a .ui-bar-inherit,\n  html .ui-bar-a .ui-bar-inherit,\n  html body .ui-footer,\n  html body .tabcontent,\n  html body .accordion,\n  html body .accordion:hover {\n    background-color: #0a1728 !important;\n    border-color: #1e2f47 !important;\n    color: #d8dee9 !important;\n    text-shadow: none !important;\n  }\n\n  html body .ui-header {\n    border-bottom-color: #243652 !important;\n    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.55) !important;\n  }\n\n  html body .nav-menu {\n    background-color: #141923 !important;\n    border-top-color: #243652 !important;\n    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.7) !important;\n  }\n\n  /* Cards & white panels */\n  html body .cloud,\n  html body #mydialog,\n  html body #myalert,\n  html body #mydialog .taxdetails,\n  html body #showPrice .taxdetails,\n  html body #showPrice .itinerary,\n  html body #showPrice .fare,\n  html body #contactinformationset .checkboxDiv,\n  html body .panel,\n  html body .activePanel,\n  html body .mobileWarningSessionInfo,\n  html body #searchNotes {\n    background-color: #141923 !important;\n    color: #d4dbe4 !important;\n    border-color: #273244 !important;\n    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5) !important;\n    text-shadow: none !important;\n  }\n\n  /* jQuery Mobile body containers (inputs, list items, popups) */\n  html body .ui-body-a,\n  html body .ui-body-b,\n  html body .ui-body-c,\n  html body .ui-page-theme-a .ui-body-inherit,\n  html .ui-bar-a .ui-body-inherit,\n  html .ui-body-a .ui-body-inherit,\n  html body .ui-group-theme-a .ui-body-inherit,\n  html body .ui-page-theme-b .ui-body-inherit,\n  html body .ui-page-theme-c .ui-body-inherit,\n  html body .ui-input-text,\n  html body .ui-input-search {\n    background-color: #10151e !important;\n    border-color: #303d52 !important;\n    color: #d4dbe4 !important;\n    text-shadow: none !important;\n  }\n\n  /* Swatch A buttons (default light #f6f6f6 listview rows & buttons) */\n  html body .ui-page-theme-a .ui-btn,\n  html body .ui-bar-a .ui-btn,\n  html body .ui-body-a .ui-btn,\n  html body .ui-group-theme-a .ui-btn,\n  html head + body .ui-btn.ui-btn-a,\n  html body .ui-page-theme-a .ui-btn:visited {\n    background-color: #18202d !important;\n    border-color: #2a364a !important;\n    color: #d4dbe4 !important;\n    text-shadow: none !important;\n  }\n\n  html body .ui-page-theme-a .ui-btn:hover,\n  html body .ui-bar-a .ui-btn:hover,\n  html body .ui-body-a .ui-btn:hover,\n  html body .ui-group-theme-a .ui-btn:hover,\n  html head + body .ui-btn.ui-btn-a:hover {\n    background-color: #212c3e !important;\n    border-color: #384963 !important;\n    color: #eef3f9 !important;\n    text-shadow: none !important;\n  }\n\n  html body .ui-page-theme-a .ui-btn:active,\n  html body .ui-bar-a .ui-btn:active,\n  html body .ui-body-a .ui-btn:active,\n  html body .ui-group-theme-a .ui-btn:active,\n  html head + body .ui-btn.ui-btn-a:active {\n    background-color: #28354b !important;\n    border-color: #465b7b !important;\n    color: #eef3f9 !important;\n    text-shadow: none !important;\n  }\n\n  /* Swatch B buttons (Delta red primary actions) */\n  html body .ui-page-theme-b .ui-btn,\n  html head + body .ui-btn.ui-btn-b,\n  html head + body .ui-btn.ui-btn-b:visited {\n    background-color: #9b2032 !important;\n    border-color: #7c1827 !important;\n    color: #f0f3f7 !important;\n    text-shadow: none !important;\n  }\n\n  html body .ui-page-theme-b .ui-btn:hover,\n  html head + body .ui-btn.ui-btn-b:hover {\n    background-color: #b0263a !important;\n    border-color: #8f1d2e !important;\n    color: #f0f3f7 !important;\n    text-shadow: none !important;\n  }\n\n  html body .ui-page-theme-b .ui-btn:active,\n  html head + body .ui-btn.ui-btn-b:active {\n    background-color: #7d1726 !important;\n    border-color: #63121e !important;\n    color: #f0f3f7 !important;\n    text-shadow: none !important;\n  }\n\n  /* Swatch C buttons (Delta navy actions) */\n  html body .ui-page-theme-c .ui-btn,\n  html head + body .ui-btn.ui-btn-c,\n  html head + body .ui-btn.ui-btn-c:visited {\n    background-color: #152b47 !important;\n    border-color: #234066 !important;\n    color: #d8dee9 !important;\n    text-shadow: none !important;\n  }\n\n  html body .ui-page-theme-c .ui-btn:hover,\n  html head + body .ui-btn.ui-btn-c:hover {\n    background-color: #1c385c !important;\n    border-color: #2c4f7c !important;\n    color: #eef3f9 !important;\n    text-shadow: none !important;\n  }\n\n  /* Active tabs/buttons */\n  html body .myactive,\n  html body .ui-page-theme-a .ui-btn.ui-btn-active {\n    background-color: #173052 !important;\n    border-color: #2c4f7c !important;\n    color: #eef3f9 !important;\n    text-shadow: none !important;\n  }\n\n  /* Mobile results tables (.mylist) */\n  html body .mylist th {\n    background-color: #172336 !important;\n    color: #d8dee9 !important;\n    border-bottom: 1px solid #29384f !important;\n  }\n\n  html body .mylist tbody tr:nth-child(odd) {\n    background-color: #151b26 !important;\n    color: #d4dbe4 !important;\n  }\n\n  html body .mylist tbody tr:nth-child(even) {\n    background-color: #1c2432 !important;\n    color: #d4dbe4 !important;\n  }\n\n  html body .mylist td {\n    border-bottom-color: #273244 !important;\n    color: #d4dbe4 !important;\n  }\n\n  html body .mylist td.nosel {\n    color: #8f9bb0 !important;\n  }\n\n  html body .mylist tbody tr.sel,\n  html body .mylist tbody tr.sel td,\n  html body .sel {\n    background-color: #3a2f12 !important;\n    color: #f3d98b !important;\n    border-color: #8a6d1f !important;\n  }\n\n  /* Itinerary / passenger lists */\n  html body .itinerary li,\n  html body #flightdetailstab .itinerary li,\n  html body #flightdetailstab .tabcontent > ul li,\n  html body .paxlist li {\n    background-color: #18202d !important;\n    color: #d4dbe4 !important;\n    border-color: #273244 !important;\n  }\n\n  /* Mobile links (beat style.css !important rules) */\n  html body .mylinks a:link,\n  html body .mylinks a:visited,\n  html body .mylinks a:hover,\n  html body .mylinks a:active,\n  html body .paxother a:link,\n  html body .paxother a:visited,\n  html body .paxother a:hover,\n  html body .paxother a:active,\n  html body #aboutvideo a:link,\n  html body #aboutvideo a:visited,\n  html body #aboutvideo a:hover,\n  html body #aboutvideo a:active,\n  html body .alink,\n  html body #standbylist-content .standbyCodeLink,\n  html body .ui-page-theme-a a {\n    color: #7cb7f5 !important;\n  }\n\n  /* Mobile warnings / advisories */\n  html body .advisory {\n    background-color: #2a1419 !important;\n    border-color: #7f2936 !important;\n    color: #f4c6ca !important;\n  }\n\n  html body .advisory h2,\n  html body .red,\n  html body .defaultRed,\n  html body #cardpymnt_msg,\n  html body #cancelConfirmation .red,\n  html body .mobileWarningIcon {\n    color: #f48b94 !important;\n  }\n\n  html body #msginfo {\n    background-color: #2e2612 !important;\n    color: #ebd699 !important;\n    border: 1px solid #806927 !important;\n  }\n\n  /* Mobile icons, pagination & loader */\n  html body .ui-btn-icon-left:after,\n  html body .ui-btn-icon-right:after,\n  html body .ui-btn-icon-top:after,\n  html body .ui-btn-icon-bottom:after,\n  html body .ui-btn-icon-notext:after {\n    background-color: rgba(255, 255, 255, 0.14) !important;\n  }\n\n  html body #searchresultstab .pagination {\n    color: #cfd8e3 !important;\n  }\n\n  html body #searchresultstab .pagination .ui-btn-icon-left:after {\n    background-color: #9aa7ba !important;\n  }\n\n  html body .ui-loader.ui-body-a {\n    background-color: #141923 !important;\n    color: #d4dbe4 !important;\n    border-color: #2b384d !important;\n  }\n\n  /* Mobile jQuery UI Datepicker */\n  html body .jqui .ui-widget-content {\n    background-color: #141923 !important;\n    border-color: #2b384d !important;\n    color: #d4dbe4 !important;\n    background-image: none !important;\n  }\n\n  html body .jqui .ui-widget-content a {\n    color: #d4dbe4 !important;\n  }\n\n  html body .jqui .ui-widget-header {\n    background-color: #172336 !important;\n    border-color: #29384f !important;\n    color: #e2e8f0 !important;\n    background-image: none !important;\n  }\n\n  html body .jqui .ui-widget-header a {\n    color: #e2e8f0 !important;\n  }\n\n  html body .jqui .ui-state-default,\n  html body .jqui .ui-widget-content .ui-state-default,\n  html body .jqui .ui-widget-header .ui-state-default {\n    background-color: #1c2432 !important;\n    border-color: #2b384d !important;\n    color: #d4dbe4 !important;\n    background-image: none !important;\n  }\n\n  html body .jqui .ui-state-hover,\n  html body .jqui .ui-widget-content .ui-state-hover,\n  html body .jqui .ui-widget-header .ui-state-hover,\n  html body .jqui .ui-state-focus,\n  html body .jqui .ui-widget-content .ui-state-focus,\n  html body .jqui .ui-widget-header .ui-state-focus {\n    background-color: #26344a !important;\n    border-color: #4b658a !important;\n    color: #eef3f9 !important;\n    background-image: none !important;\n  }\n\n  html body .jqui .ui-state-active,\n  html body .jqui .ui-widget-content .ui-state-active,\n  html body .jqui .ui-widget-header .ui-state-active {\n    background-color: #264973 !important;\n    border-color: #5c9ce6 !important;\n    color: #eef3f9 !important;\n    background-image: none !important;\n  }\n\n  html body .jqui .ui-state-highlight,\n  html body .jqui .ui-widget-content .ui-state-highlight,\n  html body .jqui .ui-widget-header .ui-state-highlight {\n    background-color: #3a2f12 !important;\n    border-color: #8a6d1f !important;\n    color: #f3d98b !important;\n    background-image: none !important;\n  }\n\n  html body .jqui .ui-datepicker-header .ui-icon {\n    filter: invert(0.85) !important;\n  }\n\n  /* ── 4. Extension UI Elements on TravelNet (indicator.css overrides) ─── */\n  /* Prefixed with `html body` to beat indicator.css loaded at idle.      */\n\n  html body #tn-filter-bar {\n    color: #d4dbe4 !important;\n  }\n\n  html body #tn-filter-bar .tn-filter-title {\n    color: #8ec5fc !important;\n  }\n\n  html body #tn-filter-bar .tn-filter-option {\n    color: #d4dbe4 !important;\n  }\n\n  html body #tn-filter-bar .tn-time-display {\n    color: #cfd8e3 !important;\n  }\n\n  html body #tn-filter-bar input[type="checkbox"] {\n    accent-color: #5c9ce6 !important;\n  }\n\n  html body #tn-filter-bar .tn-slider-track-bg {\n    background-color: #2c384d !important;\n  }\n\n  html body #tn-filter-bar .tn-slider-track-highlight {\n    background-color: #5c9ce6 !important;\n  }\n\n  html body #tn-filter-bar .tn-slider-wrapper input[type="range"]::-moz-range-thumb {\n    background-color: #5c9ce6 !important;\n    border-color: #141923 !important;\n  }\n\n  html body #tn-filter-bar .tn-slider-wrapper input[type="range"]::-moz-range-thumb:active {\n    background-color: #7cb7f5 !important;\n  }\n\n  html body #tn-filter-bar .tn-slider-wrapper input[type="range"]::-webkit-slider-thumb {\n    background-color: #5c9ce6 !important;\n    border-color: #141923 !important;\n  }\n\n  html body #tn-filter-bar .tn-slider-wrapper input[type="range"]::-webkit-slider-thumb:active {\n    background-color: #7cb7f5 !important;\n  }\n\n  html body #tn-filter-bar.tn-mobile-modal {\n    background: #141923 !important;\n    background-color: #141923 !important;\n    border-color: #2e3c52 !important;\n    box-shadow: 0 10px 32px rgba(0, 0, 0, 0.75) !important;\n  }\n\n  html body #tn-codeshare-toggle {\n    background-color: #374151 !important;\n  }\n\n  html body #tn-codeshare-toggle.active {\n    background-color: #25682a !important;\n  }\n\n  html body #tn-codeshare-badge,\n  html body #tn-filter-bar .tn-filter-badge {\n    background-color: #25682a !important;\n    color: #e8f5e9 !important;\n  }\n\n  /* Quick List (desktop & mobile) */\n  html body #tn-quick-list-container.tn-quick-mobile {\n    background-color: #141923 !important;\n    border-color: #2b384d !important;\n    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5) !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-row-label,\n  html body #tn-quick-list-container.tn-quick-mobile .tn-quick-row-label {\n    color: #cfd8e3 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-btn {\n    background-color: #9b2032 !important;\n    border-color: #7c1827 !important;\n    color: #f0f3f7 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-btn:hover {\n    background-color: #b0263a !important;\n    border-color: #8f1d2e !important;\n    color: #f0f3f7 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-btn:active {\n    background-color: #7d1726 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-btn-tomorrow {\n    background-color: #1b2230 !important;\n    color: #f28b96 !important;\n    border-color: #9b3544 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-btn-tomorrow:hover {\n    background-color: #26202a !important;\n    color: #f8a8b0 !important;\n    border-color: #c24658 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-btn-tomorrow:active {\n    background-color: #31232d !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-link {\n    color: #7cb7f5 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-link:hover {\n    color: #a3cdf9 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-form-card {\n    background-color: #1a2130 !important;\n    border-color: #2e3d54 !important;\n    color: #d4dbe4 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-form-card label {\n    color: #cfd8e3 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-form-card input.inputTextCaps {\n    background-color: #10151e !important;\n    color: #e2e8f0 !important;\n    border-color: #3a4c66 !important;\n  }\n\n  html body #tn-quick-list-container .tn-quick-error-msg {\n    color: #f48b94 !important;\n  }\n\n  /* Sortable table headers (desktop & mobile) */\n  html body #content table th.tn-sortable-th,\n  html body table th.tn-sortable-th {\n    color: #93c5fd !important;\n    text-decoration-color: rgba(147, 197, 253, 0.45) !important;\n  }\n\n  html body #content table th.tn-sortable-th:hover,\n  html body table th.tn-sortable-th:hover {\n    background-color: #22344f !important;\n    color: #f48b94 !important;\n    text-decoration-color: #f48b94 !important;\n  }\n\n  html body #content table th.tn-sortable-th.tn-sort-active,\n  html body table th.tn-sortable-th.tn-sort-active {\n    background-color: #1e3554 !important;\n    color: #e2e8f0 !important;\n  }\n\n  html body #content table th.tn-sortable-th.tn-sort-active .tn-sort-indicator,\n  html body table th.tn-sortable-th.tn-sort-active .tn-sort-indicator {\n    color: #f48b94 !important;\n  }\n\n  html body .mylist .tn-mobile-sort-btn {\n    color: #93c5fd !important;\n    text-decoration-color: rgba(147, 197, 253, 0.45) !important;\n  }\n\n  html body .mylist .tn-mobile-sort-btn.tn-sort-active {\n    background-color: #1e3554 !important;\n    color: #e2e8f0 !important;\n  }\n\n  html body .mylist .tn-mobile-sort-btn.tn-sort-active .tn-sort-indicator {\n    color: #f48b94 !important;\n  }\n\n  html body .mylist .tn-mobile-sort-sep {\n    color: #7c8aa0 !important;\n  }\n}\n';
    const darkStyle = document.createElement('style');
    darkStyle.id = 'travelnet-darkmode-styles';
    darkStyle.textContent = darkCss;
    target.appendChild(darkStyle);
  }
})();

/**
 * TravelNet Filter & Enhancer
 *
 * 1. Codeshare Filter:
 *    Hides non-selectable partner codeshare itineraries from search results on oldtravel.delta.com.
 *    Preserves selectable Delta mainline and Delta Connection partner flights.
 *    - Desktop: Managed via checkbox in the inline FILTERS section (floating icon hidden).
 *    - Mobile: Managed via the floating toggle icon in the bottom-right corner.
 *
 * 2. Filters Panel (Desktop & Mobile):
 *    - Desktop: Positioned directly below "Outbound Flight Search Results" heading and above the origin/destination bar.
 *    - Mobile: Opens as a floating popup card directly above the bottom-right filter toggle button.
 *    - Line 1: Title "FILTERS:" on its own line.
 *    - Line 2: "Hide partner codeshares" — hides partner codeshare itineraries.
 *    - Line 3: "Hide negative availability (< 0)" — filters out itineraries where all flight legs have negative Total Avail.
 *    - Line 4: "Departure window" — dual-handle range slider (1-hour steps) with live time display.
 *    - Line 5: "Arrival window" — dual-handle range slider (1-hour steps) with live time display.
 *
 * Behavior:
 *   - Default state after search: filters OFF (natural results displayed).
 *   - Sliders automatically disable when both handles are returned to outer ends (12:00 AM & 11:59 PM).
 *   - Dynamic alternating row shading: keeps visible itineraries alternating cleanly.
 *   - Departure filter applies strictly to the first flight leg; arrival filter applies strictly to the last flight leg.
 *   - Mobile filter button: turns green when any filter is active, gray when none is active. Tapping toggles the popup.
 */

(function () {
  'use strict';

  // Filter states (default: OFF)
  let filterCodeshareEnabled = false;
  let filterNegativeAvailEnabled = false;

  // Departure filter
  let filterDepEnabled = false;
  let filterDepMin = 0;       // 0 = 12:00 AM
  let filterDepMax = 1440;    // 1440 = 11:59 PM

  // Arrival filter
  let filterArrEnabled = false;
  let filterArrMin = 0;
  let filterArrMax = 1440;

  // View state
  let isMobileView = false;
  let mobileModalOpen = false;

  // Stored itinerary groups
  // Items: { rows: Array<HTMLTableRowElement>, isPartnerCodeshare: boolean, isAllNegativeAvail: boolean, depMinutes: number|null, arrMinutes: number|null }
  let desktopGroups = [];
  let mobileGroups = [];

  // Desktop sort state per <table>: { key: string|null, dir: 'asc'|'desc'|null }
  const desktopSortStates = new WeakMap();
  const desktopColumnMaps = new WeakMap();
  const mobileSortStates = new WeakMap();
  let observerInstance = null;

  // Floating codeshare indicator DOM elements (Mobile only)
  let containerEl = null;
  let badgeEl = null;
  let toggleEl = null;

  // Filter bar DOM elements (shared between desktop inline & mobile modal)
  let filterBarEl = null;

  let codeshareCheckbox = null;
  let codeshareBadge = null;

  let negAvailCheckbox = null;
  let negAvailBadge = null;

  let depCheckbox = null;
  let depDisplay = null;
  let depTrackHighlight = null;
  let depMinSlider = null;
  let depMaxSlider = null;
  let depBadge = null;

  let arrCheckbox = null;
  let arrDisplay = null;
  let arrTrackHighlight = null;
  let arrMinSlider = null;
  let arrMaxSlider = null;
  let arrBadge = null;

  // ── Time parsing and formatting helpers ───────────────────────────────────

  /**
   * Parse an "HH:MM(AM|PM)" time string into minutes from midnight (0 - 1439).
   */
  function parseTimeToMinutes(timeStr) {
    if (!timeStr) return null;
    const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  }

  /**
   * Format minutes from midnight (0 - 1440) into a user-friendly string (e.g. "8:00 AM", "11:59 PM").
   */
  function formatMinutesToTime(minutes) {
    if (minutes >= 1440) return '11:59 PM';
    let h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    const mStr = m < 10 ? '0' + m : String(m);
    return `${h}:${mStr} ${period}`;
  }

  const MONTH_INDEX_MAP = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
  };

  /**
   * Parse a "DDMon" date string (e.g. "10Sep") into { day, month }.
   */
  function parseDayMonth(dateStr) {
    if (!dateStr) return null;
    const match = dateStr.trim().match(/^(\d{1,2})\s*([A-Za-z]{3})$/);
    if (!match) return null;
    const day = parseInt(match[1], 10);
    const month = MONTH_INDEX_MAP[match[2].toLowerCase()];
    if (month === undefined || Number.isNaN(day)) return null;
    return { day, month };
  }

  /**
   * Parse a "DDMon" date and "HH:MM(AM|PM)" time into a sortable UTC timestamp (ms).
   * Handles year rollover (e.g. Dec -> Jan) relative to baseMonth/baseYear.
   */
  function parseDateTimeToTimestamp(dateStr, timeStr, baseMonth, baseYear) {
    const dm = parseDayMonth(dateStr);
    const mins = parseTimeToMinutes(timeStr);
    if (!dm && mins === null) return null;
    if (!dm) return mins;
    let year = baseYear;
    if (baseMonth !== null) {
      if (dm.month < baseMonth - 6) year += 1;
      else if (dm.month > baseMonth + 6) year -= 1;
    }
    return Date.UTC(year, dm.month, dm.day, 0, mins !== null ? mins : 0);
  }

  // ── Desktop detection helpers ─────────────────────────────────────────────

  function isDesktopCodeshare(tr) {
    if (tr.classList.contains('codeShareRow')) return true;

    const cells = tr.querySelectorAll('td');
    for (let i = 0; i < Math.min(cells.length, 3); i++) {
      const text = cells[i].textContent || '';
      if (text.includes('*')) return true;
    }
    return false;
  }

  function isDesktopSelectable(rows) {
    const firstRow = rows[0];
    if (!firstRow) return false;
    const radio = firstRow.querySelector('input[type="radio"]');
    if (!radio) return false;
    return !radio.disabled && !radio.hasAttribute('disabled');
  }

  function getDesktopRowTotalAvail(tr) {
    const cells = tr.querySelectorAll('td');
    if (cells.length < 2) return null;
    const availCell = cells[cells.length - 2];
    const text = (availCell.textContent || '').trim();
    const match = text.match(/^-?\d+/);
    if (match) {
      return parseInt(match[0], 10);
    }
    return null;
  }

  function isDesktopGroupAllNegativeAvail(rows) {
    if (!rows || rows.length === 0) return false;
    for (const row of rows) {
      const avail = getDesktopRowTotalAvail(row);
      if (avail === null || avail >= 0) {
        return false;
      }
    }
    return true;
  }

  function isDesktopItineraryStart(row, isFirstRow) {
    if (isFirstRow) return true;
    const cells = row.querySelectorAll('td');
    if (cells.length === 0) return false;
    const selectCell = cells[0];
    const hasRadio = Boolean(selectCell.querySelector('input[type="radio"]'));
    const text = (selectCell.textContent || '').trim();
    return hasRadio || text.length > 0;
  }

  const SORTABLE_HEADER_DEFS = {
    'Departure': { key: 'departure', type: 'datetime', label: 'Departure' },
    'Arrival': { key: 'arrival', type: 'datetime', label: 'Arrival' },
    'A/C': { key: 'ac', type: 'string', label: 'A/C' },
    'Delta One': { key: 'deltaOne', type: 'cabin', label: 'Delta One' },
    'First Class': { key: 'firstClass', type: 'cabin', label: 'First Class' },
    'Premium Select': { key: 'premiumSelect', type: 'cabin', label: 'Premium Select' },
    'Comfort+': { key: 'comfortPlus', type: 'cabin', label: 'Comfort+' },
    'Main Cabin': { key: 'mainCabin', type: 'cabin', label: 'Main Cabin' },
    'Total Avail': { key: 'totalAvail', type: 'number', label: 'Total Avail' }
  };

  /**
   * Build a map of sortable header columns and their exact <td> column indices from <thead>.
   */
  function getDesktopColumnMap(table) {
    const headerRows = Array.from(table.querySelectorAll('thead tr'));
    const occupied = [];
    const cols = {};

    for (let r = 0; r < headerRows.length; r++) {
      if (!occupied[r]) occupied[r] = [];
      let c = 0;
      const ths = Array.from(headerRows[r].children).filter((el) => el.tagName === 'TH');
      for (const th of ths) {
        while (occupied[r][c]) c++;
        const rowspan = parseInt(th.getAttribute('rowspan') || '1', 10);
        const colspan = parseInt(th.getAttribute('colspan') || '1', 10);

        for (let dr = 0; dr < rowspan; dr++) {
          if (!occupied[r + dr]) occupied[r + dr] = [];
          for (let dc = 0; dc < colspan; dc++) {
            occupied[r + dr][c + dc] = true;
          }
        }

        // Strip any existing indicator text before matching header title
        const rawText = Array.from(th.childNodes)
          .filter((n) => n.nodeType === Node.TEXT_NODE || !(n.classList && n.classList.contains('tn-sort-indicator')))
          .map((n) => n.textContent || '')
          .join('')
          .replace(/\s+/g, ' ')
          .trim();

        const def = SORTABLE_HEADER_DEFS[rawText];
        if (def) {
          cols[def.key] = {
            key: def.key,
            type: def.type,
            label: def.label,
            th,
            colIdx: c,
            colspan
          };
        }
        c += colspan;
      }
    }

    return cols;
  }

  /**
   * Parse the number to the left of '/' in a cabin cell (e.g. "1/2(12)" -> 1, "-" -> null).
   */
  function parseCabinLeftNumber(text) {
    if (!text) return null;
    const match = text.trim().match(/^(-?\d+)\s*\//);
    return match ? parseInt(match[1], 10) : null;
  }

  /**
   * Parse an integer from a Total Avail cell (e.g. "21" -> 21, "-3" -> -3).
   */
  function parseTotalAvailNumber(text) {
    if (!text) return null;
    const match = text.trim().match(/^-?\d+/);
    return match ? parseInt(match[0], 10) : null;
  }

  /**
   * Collect any non-<tr> sibling nodes immediately following an itinerary's last row
   * (e.g. <input type="hidden" id="outarrive1">) so they move with the itinerary when sorted.
   */
  function collectTrailingHiddenNodes(lastRow) {
    const trailing = [];
    let sibling = lastRow ? lastRow.nextElementSibling : null;
    while (sibling && sibling.tagName !== 'TR') {
      trailing.push(sibling);
      sibling = sibling.nextElementSibling;
    }
    return trailing;
  }

  function scanDesktopTable(table) {
    const flightRows = Array.from(table.querySelectorAll('tr[id^="out"], tr[id^="in"]'));
    if (flightRows.length === 0) return [];

    const colMap = getDesktopColumnMap(table);
    desktopColumnMaps.set(table, colMap);

    const tbody = flightRows[0].parentElement;
    const rawGroups = [];
    let currentGroup = [];

    for (let i = 0; i < flightRows.length; i++) {
      const row = flightRows[i];
      const isStart = isDesktopItineraryStart(row, i === 0);

      if (isStart) {
        if (currentGroup.length > 0) rawGroups.push(currentGroup);
        currentGroup = [row];
      } else {
        if (currentGroup.length > 0) currentGroup.push(row);
        else currentGroup = [row];
      }
    }

    if (currentGroup.length > 0) rawGroups.push(currentGroup);

    const depDateCol = colMap.departure ? colMap.departure.colIdx : 4;
    const depTimeCol = depDateCol + 1;
    const arrDateCol = colMap.arrival ? colMap.arrival.colIdx : 6;
    const arrTimeCol = arrDateCol + 1;
    const acCol = colMap.ac ? colMap.ac.colIdx : 8;
    const totalAvailCol = colMap.totalAvail ? colMap.totalAvail.colIdx : null;

    // Determine base month/year from first itinerary's departure date for year-rollover accuracy
    const baseYear = new Date().getFullYear();
    const firstRowCells = rawGroups[0] && rawGroups[0][0] ? rawGroups[0][0].querySelectorAll('td') : [];
    const firstDm = firstRowCells.length > depDateCol ? parseDayMonth(firstRowCells[depDateCol].textContent) : null;
    const baseMonth = firstDm ? firstDm.month : null;

    return rawGroups.map((rows, idx) => {
      if (rows[0].dataset.tnOrigIndex === undefined) {
        rows[0].dataset.tnOrigIndex = String(idx);
      }
      const originalIndex = parseInt(rows[0].dataset.tnOrigIndex, 10);

      const hasCodeshare = rows.some(isDesktopCodeshare);
      const isSelectable = isDesktopSelectable(rows);

      // Departure time is evaluated STRICTLY on the first leg (rows[0])
      // Arrival time is evaluated STRICTLY on the final leg (rows[rows.length - 1])
      const firstCells = rows[0].querySelectorAll('td');
      const lastCells = rows[rows.length - 1].querySelectorAll('td');

      const depMinutes = firstCells.length > depTimeCol ? parseTimeToMinutes(firstCells[depTimeCol].textContent) : null;
      const arrMinutes = lastCells.length > arrTimeCol ? parseTimeToMinutes(lastCells[arrTimeCol].textContent) : null;

      const departureTs =
        firstCells.length > depTimeCol
          ? parseDateTimeToTimestamp(firstCells[depDateCol].textContent, firstCells[depTimeCol].textContent, baseMonth, baseYear)
          : null;
      const arrivalTs =
        lastCells.length > arrTimeCol
          ? parseDateTimeToTimestamp(lastCells[arrDateCol].textContent, lastCells[arrTimeCol].textContent, baseMonth, baseYear)
          : null;

      const acValues = rows
        .map((r) => {
          const cells = r.querySelectorAll('td');
          return cells.length > acCol ? (cells[acCol].textContent || '').trim() : '';
        })
        .filter(Boolean);
      const acText = acValues.length > 0 ? acValues.join(' / ') : null;

      const extractMinAcrossLegs = (colIdx, parser) => {
        if (colIdx === null || colIdx === undefined) return null;
        const vals = [];
        for (const r of rows) {
          const cells = r.querySelectorAll('td');
          if (cells.length > colIdx) {
            const v = parser(cells[colIdx].textContent);
            if (v !== null) vals.push(v);
          }
        }
        return vals.length > 0 ? Math.min(...vals) : null;
      };

      const sortValues = {
        departure: departureTs,
        arrival: arrivalTs,
        ac: acText,
        deltaOne: extractMinAcrossLegs(colMap.deltaOne ? colMap.deltaOne.colIdx : null, parseCabinLeftNumber),
        firstClass: extractMinAcrossLegs(colMap.firstClass ? colMap.firstClass.colIdx : null, parseCabinLeftNumber),
        premiumSelect: extractMinAcrossLegs(colMap.premiumSelect ? colMap.premiumSelect.colIdx : null, parseCabinLeftNumber),
        comfortPlus: extractMinAcrossLegs(colMap.comfortPlus ? colMap.comfortPlus.colIdx : null, parseCabinLeftNumber),
        mainCabin: extractMinAcrossLegs(colMap.mainCabin ? colMap.mainCabin.colIdx : null, parseCabinLeftNumber),
        totalAvail:
          totalAvailCol !== null
            ? extractMinAcrossLegs(totalAvailCol, parseTotalAvailNumber)
            : extractMinAcrossLegs(null, (t) => t) // fallback handled below if needed
      };

      // Fallback for totalAvail if thead wasn't matched
      if (totalAvailCol === null) {
        const vals = rows.map(getDesktopRowTotalAvail).filter((v) => v !== null);
        sortValues.totalAvail = vals.length > 0 ? Math.min(...vals) : null;
      }

      return {
        table,
        tbody,
        rows,
        trailingNodes: collectTrailingHiddenNodes(rows[rows.length - 1]),
        originalIndex,
        sortValues,
        isPartnerCodeshare: hasCodeshare && !isSelectable,
        isAllNegativeAvail: isDesktopGroupAllNegativeAvail(rows),
        depMinutes,
        arrMinutes
      };
    });
  }

  /**
   * Update visual arrow indicators and active classes on all sortable headers in a table.
   */
  function updateDesktopSortHeaderUI(table) {
    const colMap = desktopColumnMaps.get(table);
    if (!colMap) return;
    const state = desktopSortStates.get(table) || { key: null, dir: null };

    for (const col of Object.values(colMap)) {
      const th = col.th;
      const indicator = th.querySelector('.tn-sort-indicator');
      if (!indicator) continue;

      if (state.key === col.key && state.dir) {
        th.classList.add('tn-sort-active');
        indicator.textContent = state.dir === 'asc' ? '▲' : '▼';
        th.setAttribute('aria-sort', state.dir === 'asc' ? 'ascending' : 'descending');
      } else {
        th.classList.remove('tn-sort-active');
        indicator.textContent = '⇅';
        th.setAttribute('aria-sort', 'none');
      }
    }
  }

  /**
   * Attach clickable sort styling, indicators, and click handlers to desktop table headers.
   */
  function ensureDesktopSortHeaders(table) {
    const colMap = desktopColumnMaps.get(table);
    if (!colMap) return;

    for (const col of Object.values(colMap)) {
      const th = col.th;
      th.classList.add('tn-sortable-th');

      if (!th.querySelector('.tn-sort-indicator')) {
        const indicator = document.createElement('span');
        indicator.className = 'tn-sort-indicator';
        indicator.textContent = '⇅';
        indicator.setAttribute('aria-hidden', 'true');
        th.appendChild(indicator);
      }

      if (!th.title) {
        th.title = `Click to sort by ${col.label}`;
      }

      if (!th.dataset.tnSortBound) {
        th.dataset.tnSortBound = '1';
        th.addEventListener('click', () => {
          const current = desktopSortStates.get(table) || { key: null, dir: null };
          let nextState;
          if (current.key !== col.key) {
            nextState = { key: col.key, dir: 'asc' };
          } else if (current.dir === 'asc') {
            nextState = { key: col.key, dir: 'desc' };
          } else {
            nextState = { key: null, dir: null };
          }
          desktopSortStates.set(table, nextState);
          applyDesktopSort(table);
          updateDOM();
        });
      }
    }

    updateDesktopSortHeaderUI(table);
  }

  /**
   * Compute the next sort state in the 3-click cycle: asc -> desc -> off.
   */
  function nextSortState(current, key) {
    if (!current || current.key !== key) return { key, dir: 'asc' };
    if (current.dir === 'asc') return { key, dir: 'desc' };
    return { key: null, dir: null };
  }

  /**
   * Sort itinerary groups according to `state`, keeping null values at the bottom
   * and preserving `originalIndex` as a stable tie-breaker.
   */
  function sortGroupsByState(groups, state) {
    return [...groups].sort((a, b) => {
      if (!state || !state.key || !state.dir) {
        return a.originalIndex - b.originalIndex;
      }

      const valA = a.sortValues[state.key];
      const valB = b.sortValues[state.key];

      if (valA === null && valB === null) return a.originalIndex - b.originalIndex;
      if (valA === null) return 1;
      if (valB === null) return -1;

      let cmp = 0;
      if (typeof valA === 'string' && typeof valB === 'string') {
        cmp = valA.localeCompare(valB, undefined, { numeric: false, sensitivity: 'base' });
      } else {
        cmp = valA < valB ? -1 : valA > valB ? 1 : 0;
      }

      if (cmp === 0) return a.originalIndex - b.originalIndex;
      return state.dir === 'asc' ? cmp : -cmp;
    });
  }

  /**
   * Sort desktopGroups belonging to `table` according to its current sort state
   * and reorder the DOM rows in `tbody` (preserving trailing hidden inputs).
   */
  function applyDesktopSort(table) {
    const state = desktopSortStates.get(table) || { key: null, dir: null };
    const tableGroups = desktopGroups.filter((g) => g.table === table);
    if (tableGroups.length === 0) return;

    const tbody = tableGroups[0].tbody;
    if (!tbody) return;

    const sorted = sortGroupsByState(tableGroups, state);

    // Replace the slice of desktopGroups for this table in sorted order
    let sIdx = 0;
    for (let i = 0; i < desktopGroups.length; i++) {
      if (desktopGroups[i].table === table) {
        desktopGroups[i] = sorted[sIdx++];
      }
    }

    // Reorder DOM nodes without triggering the MutationObserver rescan loop
    const frag = document.createDocumentFragment();
    for (const group of sorted) {
      for (const row of group.rows) {
        frag.appendChild(row);
      }
      for (const node of group.trailingNodes) {
        frag.appendChild(node);
      }
    }
    tbody.appendChild(frag);

    if (observerInstance) {
      observerInstance.takeRecords();
    }

    updateDesktopSortHeaderUI(table);
  }

  // ── Mobile detection helpers ──────────────────────────────────────────────

  function isMobileCodeshare(tr) {
    const rel = tr.getAttribute('rel') || '';
    if (/\|C$/i.test(rel)) return true;
    if (tr.classList.contains('codeShareRow')) return true;

    const alinks = tr.querySelectorAll('.alink');
    for (const alink of alinks) {
      const parent = alink.parentElement;
      if (alink.textContent.includes('*') || (parent && parent.textContent.includes('*'))) {
        return true;
      }
    }

    if (tr.querySelector('.nosel') && tr.textContent.includes('*')) return true;
    return tr.textContent.includes('*');
  }

  function isMobileSelectable(tr) {
    const rel = tr.getAttribute('rel') || '';
    if (/\|C$/i.test(rel)) return false;
    if (tr.querySelector('.ui-icon-forbidden')) return false;
    if (tr.querySelector('.nosel')) return false;
    return Boolean(tr.querySelector('.ui-icon-o')) || /\|[0-9]+$/i.test(rel);
  }

  function getMobileRowTimes(row) {
    const cells = row.querySelectorAll('td');
    if (cells.length < 2) return { depMinutes: null, arrMinutes: null };
    const text = cells[1].textContent || '';
    const matches = text.match(/\d{1,2}:\d{2}\s*(?:AM|PM)/gi);
    if (!matches || matches.length === 0) {
      return { depMinutes: null, arrMinutes: null };
    }
    const depMinutes = parseTimeToMinutes(matches[0]);
    const arrMinutes = parseTimeToMinutes(matches[matches.length - 1]);
    return { depMinutes, arrMinutes };
  }

  function isMobileRowAllNegativeAvail(row) {
    const cells = row.querySelectorAll('td');
    if (cells.length < 5) return false;
    const labelCell = cells[3];
    const valCell = cells[4];
    const labelLines = labelCell.innerHTML.split(/<br\s*\/?>/i);
    const valLines = valCell.innerHTML.split(/<br\s*\/?>/i);

    const avails = [];
    for (let i = 0; i < Math.min(labelLines.length, valLines.length); i++) {
      const l = labelLines[i].replace(/<[^>]+>/g, '').trim();
      if (l.includes('Total Avail')) {
        const v = valLines[i].replace(/<[^>]+>/g, '').trim();
        const match = v.match(/^-?\d+/);
        if (match) {
          avails.push(parseInt(match[0], 10));
        } else {
          return false;
        }
      }
    }

    if (avails.length === 0) return false;
    return avails.every((n) => n < 0);
  }

  /**
   * Extract departure timestamp, arrival timestamp, and lowest non-'/' Avail number for a mobile row.
   */
  function getMobileRowSortValues(row, baseMonth, baseYear) {
    const cells = row.querySelectorAll('td');
    let departure = null;
    let arrival = null;

    const infoText = (cells[1] ? cells[1].textContent : '') || (cells[2] ? cells[2].textContent : '') || '';
    const dtMatches = Array.from(infoText.matchAll(/(\d{1,2}\s*[A-Za-z]{3})\s+(\d{1,2}:\d{2}\s*(?:AM|PM))/gi));
    if (dtMatches.length > 0) {
      departure = parseDateTimeToTimestamp(dtMatches[0][1], dtMatches[0][2], baseMonth, baseYear);
      const last = dtMatches[dtMatches.length - 1];
      arrival = parseDateTimeToTimestamp(last[1], last[2], baseMonth, baseYear);
    } else {
      const times = getMobileRowTimes(row);
      departure = times.depMinutes;
      arrival = times.arrMinutes;
    }

    // Avail / Auth column: find the lowest integer line that does not contain '/'
    let avail = null;
    const valCell = cells.length >= 5 ? cells[4] : null;
    if (valCell) {
      const lines = valCell.innerHTML.split(/<br\s*\/?>/i);
      const nums = [];
      for (const rawLine of lines) {
        const clean = rawLine.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').trim();
        if (!clean || clean.includes('/')) continue;
        if (/^-?\d+$/.test(clean)) {
          nums.push(parseInt(clean, 10));
        }
      }
      if (nums.length > 0) {
        avail = Math.min(...nums);
      }
    }

    return { departure, arrival, avail };
  }

  function scanMobileTable(table) {
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    const groups = [];
    const baseYear = new Date().getFullYear();
    let baseMonth = null;

    let idx = 0;
    for (const row of rows) {
      if (row.querySelector('th') || row.querySelector('td.empty')) continue;

      const rel = row.getAttribute('rel') || '';
      const isMobileFlight =
        /^(outbound|return)\|/i.test(rel) ||
        Boolean(row.querySelector('.alink')) ||
        Boolean(row.querySelector('.ui-icon-o, .ui-icon-forbidden'));

      if (isMobileFlight) {
        if (baseMonth === null) {
          const cells = row.querySelectorAll('td');
          const infoText = (cells[1] ? cells[1].textContent : '') || (cells[2] ? cells[2].textContent : '') || '';
          const firstDate = infoText.match(/(\d{1,2}\s*[A-Za-z]{3})/);
          if (firstDate) {
            const dm = parseDayMonth(firstDate[1]);
            if (dm) baseMonth = dm.month;
          }
        }

        if (row.dataset.tnOrigIndex === undefined) {
          row.dataset.tnOrigIndex = String(idx);
        }
        const originalIndex = parseInt(row.dataset.tnOrigIndex, 10);
        idx++;

        const isCodeshare = isMobileCodeshare(row);
        const isSelectable = isMobileSelectable(row);
        const times = getMobileRowTimes(row);
        const isAllNegativeAvail = isMobileRowAllNegativeAvail(row);
        const sortValues = getMobileRowSortValues(row, baseMonth, baseYear);

        groups.push({
          table,
          tbody: row.parentElement,
          rows: [row],
          originalIndex,
          sortValues,
          isPartnerCodeshare: isCodeshare && !isSelectable,
          isAllNegativeAvail,
          depMinutes: times.depMinutes,
          arrMinutes: times.arrMinutes
        });
      }
    }

    return groups;
  }

  /**
   * Update visual arrow indicators and active states on mobile table sort controls.
   */
  function updateMobileSortHeaderUI(table) {
    const state = mobileSortStates.get(table) || { key: null, dir: null };
    const btns = table.querySelectorAll('thead .tn-mobile-sort-btn');

    for (const btn of btns) {
      const key = btn.getAttribute('data-sort-key');
      const indicator = btn.querySelector('.tn-sort-indicator');
      if (!indicator) continue;

      if (state.key === key && state.dir) {
        btn.classList.add('tn-sort-active');
        indicator.textContent = state.dir === 'asc' ? '▲' : '▼';
      } else {
        btn.classList.remove('tn-sort-active');
        indicator.textContent = '⇅';
      }
    }
  }

  /**
   * Replace "Flt Dpt-Arv" with individually clickable "Dep" / "Arv" controls
   * and make "Avail / Auth" clickable on mobile flight tables.
   */
  function ensureMobileSortHeaders(table) {
    const ths = Array.from(table.querySelectorAll('thead th'));

    const bindSortBtn = (btn, key) => {
      if (btn.dataset.tnSortBound) return;
      btn.dataset.tnSortBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const current = mobileSortStates.get(table) || { key: null, dir: null };
        mobileSortStates.set(table, nextSortState(current, key));
        applyMobileSort(table);
        updateDOM();
      });
    };

    const createSortBtn = (label, key, title) => {
      const btn = document.createElement('span');
      btn.className = 'tn-mobile-sort-btn';
      btn.setAttribute('data-sort-key', key);
      btn.title = title;
      btn.appendChild(document.createTextNode(label));
      const ind = document.createElement('span');
      ind.className = 'tn-sort-indicator';
      ind.textContent = '⇅';
      ind.setAttribute('aria-hidden', 'true');
      btn.appendChild(ind);
      bindSortBtn(btn, key);
      return btn;
    };

    for (const th of ths) {
      const text = th.textContent.replace(/\s+/g, ' ').trim();

      if (/^flt\s+(?:dpt|dep)\s*-\s*arv$/i.test(text) && !th.dataset.tnMobileDepArv) {
        th.dataset.tnMobileDepArv = '1';
        th.textContent = '';
        th.appendChild(createSortBtn('Dep', 'departure', 'Tap to sort by Departure'));
        const sep = document.createElement('span');
        sep.className = 'tn-mobile-sort-sep';
        sep.textContent = ' - ';
        th.appendChild(sep);
        th.appendChild(createSortBtn('Arv', 'arrival', 'Tap to sort by Arrival'));
      } else if (/^avail\s*\/\s*auth$/i.test(text) && !th.dataset.tnMobileAvail) {
        th.dataset.tnMobileAvail = '1';
        th.textContent = '';
        th.appendChild(createSortBtn('Avail / Auth', 'avail', 'Tap to sort by lowest Total Avail'));
      }
    }

    updateMobileSortHeaderUI(table);
  }

  /**
   * Sort mobileGroups belonging to `table` according to its current sort state
   * and reorder the DOM rows in `tbody`.
   */
  function applyMobileSort(table) {
    const state = mobileSortStates.get(table) || { key: null, dir: null };
    const tableGroups = mobileGroups.filter((g) => g.table === table);
    if (tableGroups.length === 0) return;

    const tbody = tableGroups[0].tbody;
    if (!tbody) return;

    const sorted = sortGroupsByState(tableGroups, state);

    let sIdx = 0;
    for (let i = 0; i < mobileGroups.length; i++) {
      if (mobileGroups[i].table === table) {
        mobileGroups[i] = sorted[sIdx++];
      }
    }

    const frag = document.createDocumentFragment();
    for (const group of sorted) {
      for (const row of group.rows) {
        frag.appendChild(row);
      }
    }
    tbody.appendChild(frag);

    if (observerInstance) {
      observerInstance.takeRecords();
    }

    updateMobileSortHeaderUI(table);
  }

  // ── Desktop & Mobile Filter Bar UI ────────────────────────────────────────

  function findDesktopFilterBarTarget() {
    const resultsBar = document.querySelector('table.resultsBar, .resultsBar');
    if (resultsBar && resultsBar.parentNode) return resultsBar;

    const scrollDiv = document.getElementById('searchTableScrollFixed');
    if (scrollDiv && scrollDiv.parentNode) return scrollDiv;

    const flightsTable = document.getElementById('flightsOut') || document.getElementById('flightsIn');
    if (flightsTable && flightsTable.parentNode) return flightsTable;

    const flightRow = document.querySelector('tr[id^="out"], tr[id^="in"]');
    if (flightRow) {
      const table = flightRow.closest('table');
      if (table && table.parentNode) return table;
    }

    return null;
  }

  function updateSliderVisuals(type) {
    if (type === 'dep') {
      const minPct = (filterDepMin / 1440) * 100;
      const maxPct = (filterDepMax / 1440) * 100;
      if (depTrackHighlight) {
        depTrackHighlight.style.left = `${minPct}%`;
        depTrackHighlight.style.width = `${maxPct - minPct}%`;
      }
      if (depDisplay) {
        depDisplay.textContent = `${formatMinutesToTime(filterDepMin)} – ${formatMinutesToTime(filterDepMax)}`;
      }
    } else if (type === 'arr') {
      const minPct = (filterArrMin / 1440) * 100;
      const maxPct = (filterArrMax / 1440) * 100;
      if (arrTrackHighlight) {
        arrTrackHighlight.style.left = `${minPct}%`;
        arrTrackHighlight.style.width = `${maxPct - minPct}%`;
      }
      if (arrDisplay) {
        arrDisplay.textContent = `${formatMinutesToTime(filterArrMin)} – ${formatMinutesToTime(filterArrMax)}`;
      }
    }
  }

  function ensureFilterBar() {
    let bar = document.getElementById('tn-filter-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'tn-filter-bar';

      // ── Line 1: Title "FILTERS:" on its own line ──────────────────────────
      const titleRow = document.createElement('div');
      titleRow.className = 'tn-filter-row';

      const title = document.createElement('span');
      title.className = 'tn-filter-title';
      title.textContent = 'Filters:';
      titleRow.appendChild(title);
      bar.appendChild(titleRow);

      // ── Line 2: Codeshare Filter ──────────────────────────────────────────
      const line2 = document.createElement('div');
      line2.className = 'tn-filter-row';

      const csLabel = document.createElement('label');
      csLabel.className = 'tn-filter-option';
      csLabel.title = 'Hides non-selectable partner codeshare itineraries (retains Delta Connection)';

      const csCb = document.createElement('input');
      csCb.type = 'checkbox';
      csCb.id = 'tn-filter-codeshare';
      csCb.checked = filterCodeshareEnabled;
      csCb.addEventListener('change', (e) => {
        filterCodeshareEnabled = e.target.checked;
        updateDOM();
      });

      const csSpan = document.createElement('span');
      csSpan.textContent = 'Hide partner codeshares';

      const csBdg = document.createElement('span');
      csBdg.id = 'tn-filter-codeshare-badge';
      csBdg.className = 'tn-filter-badge';
      csBdg.style.display = 'none';

      csLabel.appendChild(csCb);
      csLabel.appendChild(csSpan);
      csLabel.appendChild(csBdg);
      line2.appendChild(csLabel);
      bar.appendChild(line2);

      // ── Line 3: Negative Availability ─────────────────────────────────────
      const line3 = document.createElement('div');
      line3.className = 'tn-filter-row';

      const negLabel = document.createElement('label');
      negLabel.className = 'tn-filter-option';
      negLabel.title = 'Hides search results where all flight legs have negative Total Avail';

      const negCb = document.createElement('input');
      negCb.type = 'checkbox';
      negCb.id = 'tn-filter-negative-avail';
      negCb.checked = filterNegativeAvailEnabled;
      negCb.addEventListener('change', (e) => {
        filterNegativeAvailEnabled = e.target.checked;
        updateDOM();
      });

      const negSpan = document.createElement('span');
      negSpan.textContent = 'Hide negative availability (< 0)';

      const negBdg = document.createElement('span');
      negBdg.id = 'tn-filter-negative-avail-badge';
      negBdg.className = 'tn-filter-badge';
      negBdg.style.display = 'none';

      negLabel.appendChild(negCb);
      negLabel.appendChild(negSpan);
      negLabel.appendChild(negBdg);
      line3.appendChild(negLabel);
      bar.appendChild(line3);

      // ── Line 4: Departure Time Filter (1-hour steps) ──────────────────────
      const line4 = document.createElement('div');
      line4.className = 'tn-filter-row';

      const depLbl = document.createElement('label');
      depLbl.className = 'tn-filter-option tn-filter-label-fixed';
      depLbl.title = 'Filter itineraries by departure time window';

      const depCb = document.createElement('input');
      depCb.type = 'checkbox';
      depCb.id = 'tn-filter-dep-time';
      depCb.checked = filterDepEnabled;
      depCb.addEventListener('change', (e) => {
        filterDepEnabled = e.target.checked;
        updateDOM();
      });

      const depSpan = document.createElement('span');
      depSpan.textContent = 'Departure:';

      depLbl.appendChild(depCb);
      depLbl.appendChild(depSpan);
      line4.appendChild(depLbl);

      const depDisp = document.createElement('span');
      depDisp.className = 'tn-time-display';
      depDisp.id = 'tn-dep-time-display';
      depDisp.textContent = `${formatMinutesToTime(filterDepMin)} – ${formatMinutesToTime(filterDepMax)}`;
      line4.appendChild(depDisp);

      const depSliderWrapper = document.createElement('div');
      depSliderWrapper.className = 'tn-slider-wrapper';

      const depTrackBg = document.createElement('div');
      depTrackBg.className = 'tn-slider-track-bg';
      depSliderWrapper.appendChild(depTrackBg);

      const depTrackHl = document.createElement('div');
      depTrackHl.className = 'tn-slider-track-highlight';
      depTrackHl.id = 'tn-dep-track-highlight';
      depTrackHl.style.left = '0%';
      depTrackHl.style.width = '100%';
      depSliderWrapper.appendChild(depTrackHl);

      const depMinInp = document.createElement('input');
      depMinInp.type = 'range';
      depMinInp.id = 'tn-dep-time-min';
      depMinInp.min = '0';
      depMinInp.max = '1440';
      depMinInp.step = '60';
      depMinInp.value = String(filterDepMin);

      const depMaxInp = document.createElement('input');
      depMaxInp.type = 'range';
      depMaxInp.id = 'tn-dep-time-max';
      depMaxInp.min = '0';
      depMaxInp.max = '1440';
      depMaxInp.step = '60';
      depMaxInp.value = String(filterDepMax);

      depMinInp.addEventListener('input', () => {
        depMinInp.style.zIndex = '3';
        depMaxInp.style.zIndex = '2';
        let val = parseInt(depMinInp.value, 10);
        if (val > filterDepMax - 60) {
          val = filterDepMax - 60;
          depMinInp.value = String(val);
        }
        filterDepMin = val;
        updateSliderVisuals('dep');
      });

      depMaxInp.addEventListener('input', () => {
        depMaxInp.style.zIndex = '3';
        depMinInp.style.zIndex = '2';
        let val = parseInt(depMaxInp.value, 10);
        if (val < filterDepMin + 60) {
          val = filterDepMin + 60;
          depMaxInp.value = String(val);
        }
        filterDepMax = val;
        updateSliderVisuals('dep');
      });

      function handleDepSliderChange() {
        const isDefault = filterDepMin === 0 && filterDepMax === 1440;
        filterDepEnabled = !isDefault;
        depCb.checked = !isDefault;
        updateDOM();
      }

      depMinInp.addEventListener('change', handleDepSliderChange);
      depMaxInp.addEventListener('change', handleDepSliderChange);

      depSliderWrapper.appendChild(depMinInp);
      depSliderWrapper.appendChild(depMaxInp);
      line4.appendChild(depSliderWrapper);

      const depBdg = document.createElement('span');
      depBdg.id = 'tn-filter-dep-time-badge';
      depBdg.className = 'tn-filter-badge';
      depBdg.style.display = 'none';
      line4.appendChild(depBdg);

      bar.appendChild(line4);

      // ── Line 5: Arrival Time Filter (1-hour steps) ────────────────────────
      const line5 = document.createElement('div');
      line5.className = 'tn-filter-row';

      const arrLbl = document.createElement('label');
      arrLbl.className = 'tn-filter-option tn-filter-label-fixed';
      arrLbl.title = 'Filter itineraries by arrival time window';

      const arrCb = document.createElement('input');
      arrCb.type = 'checkbox';
      arrCb.id = 'tn-filter-arr-time';
      arrCb.checked = filterArrEnabled;
      arrCb.addEventListener('change', (e) => {
        filterArrEnabled = e.target.checked;
        updateDOM();
      });

      const arrSpan = document.createElement('span');
      arrSpan.textContent = 'Arrival:';

      arrLbl.appendChild(arrCb);
      arrLbl.appendChild(arrSpan);
      line5.appendChild(arrLbl);

      const arrDisp = document.createElement('span');
      arrDisp.className = 'tn-time-display';
      arrDisp.id = 'tn-arr-time-display';
      arrDisp.textContent = `${formatMinutesToTime(filterArrMin)} – ${formatMinutesToTime(filterArrMax)}`;
      line5.appendChild(arrDisp);

      const arrSliderWrapper = document.createElement('div');
      arrSliderWrapper.className = 'tn-slider-wrapper';

      const arrTrackBg = document.createElement('div');
      arrTrackBg.className = 'tn-slider-track-bg';
      arrSliderWrapper.appendChild(arrTrackBg);

      const arrTrackHl = document.createElement('div');
      arrTrackHl.className = 'tn-slider-track-highlight';
      arrTrackHl.id = 'tn-arr-track-highlight';
      arrTrackHl.style.left = '0%';
      arrTrackHl.style.width = '100%';
      arrSliderWrapper.appendChild(arrTrackHl);

      const arrMinInp = document.createElement('input');
      arrMinInp.type = 'range';
      arrMinInp.id = 'tn-arr-time-min';
      arrMinInp.min = '0';
      arrMinInp.max = '1440';
      arrMinInp.step = '60';
      arrMinInp.value = String(filterArrMin);

      const arrMaxInp = document.createElement('input');
      arrMaxInp.type = 'range';
      arrMaxInp.id = 'tn-arr-time-max';
      arrMaxInp.min = '0';
      arrMaxInp.max = '1440';
      arrMaxInp.step = '60';
      arrMaxInp.value = String(filterArrMax);

      arrMinInp.addEventListener('input', () => {
        arrMinInp.style.zIndex = '3';
        arrMaxInp.style.zIndex = '2';
        let val = parseInt(arrMinInp.value, 10);
        if (val > filterArrMax - 60) {
          val = filterArrMax - 60;
          arrMinInp.value = String(val);
        }
        filterArrMin = val;
        updateSliderVisuals('arr');
      });

      arrMaxInp.addEventListener('input', () => {
        arrMaxInp.style.zIndex = '3';
        arrMinInp.style.zIndex = '2';
        let val = parseInt(arrMaxInp.value, 10);
        if (val < filterArrMin + 60) {
          val = filterArrMin + 60;
          arrMaxInp.value = String(val);
        }
        filterArrMax = val;
        updateSliderVisuals('arr');
      });

      function handleArrSliderChange() {
        const isDefault = filterArrMin === 0 && filterArrMax === 1440;
        filterArrEnabled = !isDefault;
        arrCb.checked = !isDefault;
        updateDOM();
      }

      arrMinInp.addEventListener('change', handleArrSliderChange);
      arrMaxInp.addEventListener('change', handleArrSliderChange);

      arrSliderWrapper.appendChild(arrMinInp);
      arrSliderWrapper.appendChild(arrMaxInp);
      line5.appendChild(arrSliderWrapper);

      const arrBdg = document.createElement('span');
      arrBdg.id = 'tn-filter-arr-time-badge';
      arrBdg.className = 'tn-filter-badge';
      arrBdg.style.display = 'none';
      line5.appendChild(arrBdg);

      bar.appendChild(line5);
    }

    filterBarEl = bar;

    codeshareCheckbox = bar.querySelector('#tn-filter-codeshare');
    codeshareBadge = bar.querySelector('#tn-filter-codeshare-badge');

    negAvailCheckbox = bar.querySelector('#tn-filter-negative-avail');
    negAvailBadge = bar.querySelector('#tn-filter-negative-avail-badge');

    depCheckbox = bar.querySelector('#tn-filter-dep-time');
    depDisplay = bar.querySelector('#tn-dep-time-display');
    depTrackHighlight = bar.querySelector('#tn-dep-track-highlight');
    depMinSlider = bar.querySelector('#tn-dep-time-min');
    depMaxSlider = bar.querySelector('#tn-dep-time-max');
    depBadge = bar.querySelector('#tn-filter-dep-time-badge');

    arrCheckbox = bar.querySelector('#tn-filter-arr-time');
    arrDisplay = bar.querySelector('#tn-arr-time-display');
    arrTrackHighlight = bar.querySelector('#tn-arr-track-highlight');
    arrMinSlider = bar.querySelector('#tn-arr-time-min');
    arrMaxSlider = bar.querySelector('#tn-arr-time-max');
    arrBadge = bar.querySelector('#tn-filter-arr-time-badge');

    if (isMobileView) {
      bar.classList.add('tn-mobile-modal');
      if (bar.parentNode !== document.body) {
        document.body.appendChild(bar);
      }
      bar.style.display = mobileModalOpen ? 'flex' : 'none';
    } else {
      bar.classList.remove('tn-mobile-modal');
      const targetContainer = findDesktopFilterBarTarget();
      if (targetContainer && targetContainer.parentNode) {
        if (bar.parentNode !== targetContainer.parentNode || bar.nextSibling !== targetContainer) {
          targetContainer.parentNode.insertBefore(bar, targetContainer);
        }
      }
      bar.style.display = desktopGroups.length > 0 ? 'flex' : 'none';
    }
  }

  function updateFilterBar() {
    if (!filterBarEl) return;

    if (codeshareCheckbox) codeshareCheckbox.checked = filterCodeshareEnabled;
    if (negAvailCheckbox) negAvailCheckbox.checked = filterNegativeAvailEnabled;
    if (depCheckbox) depCheckbox.checked = filterDepEnabled;
    if (arrCheckbox) arrCheckbox.checked = filterArrEnabled;

    updateSliderVisuals('dep');
    updateSliderVisuals('arr');

    const groups = isMobileView ? mobileGroups : desktopGroups;

    // Codeshare filter badge
    if (codeshareBadge) {
      const csCount = groups.filter((g) => g.isPartnerCodeshare).length;
      if (filterCodeshareEnabled) {
        codeshareBadge.textContent = `${csCount} hidden`;
        codeshareBadge.style.display = 'inline-block';
      } else {
        codeshareBadge.style.display = 'none';
      }
    }

    // Negative Avail badge
    if (negAvailBadge) {
      const negCount = groups.filter((g) => g.isAllNegativeAvail).length;
      if (filterNegativeAvailEnabled) {
        negAvailBadge.textContent = `${negCount} hidden`;
        negAvailBadge.style.display = 'inline-block';
      } else {
        negAvailBadge.style.display = 'none';
      }
    }

    // Departure window badge
    if (depBadge) {
      const depCount = groups.filter(
        (g) => g.depMinutes === null || g.depMinutes < filterDepMin || g.depMinutes > filterDepMax
      ).length;
      if (filterDepEnabled) {
        depBadge.textContent = `${depCount} hidden`;
        depBadge.style.display = 'inline-block';
      } else {
        depBadge.style.display = 'none';
      }
    }

    // Arrival window badge
    if (arrBadge) {
      const arrCount = groups.filter(
        (g) => g.arrMinutes === null || g.arrMinutes < filterArrMin || g.arrMinutes > filterArrMax
      ).length;
      if (filterArrEnabled) {
        arrBadge.textContent = `${arrCount} hidden`;
        arrBadge.style.display = 'inline-block';
      } else {
        arrBadge.style.display = 'none';
      }
    }
  }

  // ── Floating Filter Button UI (Mobile only) ───────────────────────────────

  function ensureIndicator() {
    const existing = document.getElementById('tn-codeshare-container');
    if (existing) {
      containerEl = existing;
      badgeEl = existing.querySelector('#tn-codeshare-badge');
      toggleEl = existing.querySelector('#tn-codeshare-toggle');
      return;
    }

    containerEl = document.createElement('div');
    containerEl.id = 'tn-codeshare-container';

    badgeEl = document.createElement('div');
    badgeEl.id = 'tn-codeshare-badge';
    containerEl.appendChild(badgeEl);

    toggleEl = document.createElement('div');
    toggleEl.id = 'tn-codeshare-toggle';

    // SVG filter funnel icon
    toggleEl.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
    </svg>`;

    toggleEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      mobileModalOpen = !mobileModalOpen;
      ensureFilterBar();
      if (filterBarEl) {
        filterBarEl.style.display = mobileModalOpen ? 'flex' : 'none';
      }
    });

    containerEl.appendChild(toggleEl);
    document.body.appendChild(containerEl);

    // Tap outside modal closes the options
    document.addEventListener('click', (e) => {
      if (!isMobileView || !mobileModalOpen || !filterBarEl) return;
      if (filterBarEl.contains(e.target) || (containerEl && containerEl.contains(e.target))) {
        return;
      }
      mobileModalOpen = false;
      filterBarEl.style.display = 'none';
    });
  }

  function updateIndicator() {
    ensureIndicator();

    if (!isMobileView || mobileGroups.length === 0) {
      containerEl.style.display = 'none';
      if (filterBarEl && isMobileView) filterBarEl.style.display = 'none';
      return;
    }

    containerEl.style.display = 'flex';

    const isAnyActive =
      filterCodeshareEnabled ||
      filterNegativeAvailEnabled ||
      filterDepEnabled ||
      filterArrEnabled;

    if (isAnyActive) {
      toggleEl.classList.add('active'); // Green when any filter is active
      toggleEl.title = 'Filters are ACTIVE. Tap to view/edit filters.';
    } else {
      toggleEl.classList.remove('active'); // Gray when no filter is active
      toggleEl.title = 'Filters are OFF. Tap to open filters.';
    }

    // Count total hidden items on mobile
    let totalHidden = 0;
    for (const group of mobileGroups) {
      const isCodeshareHidden = filterCodeshareEnabled && group.isPartnerCodeshare;
      const isNegativeAvailHidden = filterNegativeAvailEnabled && group.isAllNegativeAvail;
      const isDepHidden =
        filterDepEnabled &&
        (group.depMinutes === null || group.depMinutes < filterDepMin || group.depMinutes > filterDepMax);
      const isArrHidden =
        filterArrEnabled &&
        (group.arrMinutes === null || group.arrMinutes < filterArrMin || group.arrMinutes > filterArrMax);
      if (isCodeshareHidden || isNegativeAvailHidden || isDepHidden || isArrHidden) {
        totalHidden++;
      }
    }

    if (isAnyActive && totalHidden > 0) {
      badgeEl.textContent = `${totalHidden} hidden`;
      badgeEl.style.display = 'block';
    } else {
      badgeEl.style.display = 'none';
    }
  }

  // ── Main scan & filter logic ──────────────────────────────────────────────

  function scanAndFilter() {
    desktopGroups = [];
    mobileGroups = [];

    // 1. Scan for Mobile results tables
    const mobileTables = document.querySelectorAll(
      '#outboundflightstable, #returnflightstable, table.mylist table'
    );
    let foundMobile = false;

    for (const table of mobileTables) {
      const itineraries = scanMobileTable(table);
      if (itineraries.length > 0) {
        foundMobile = true;
        for (const item of itineraries) {
          mobileGroups.push(item);
        }

        ensureMobileSortHeaders(table);
        const sortState = mobileSortStates.get(table);
        if (sortState && sortState.dir) {
          applyMobileSort(table);
        }
      }
    }

    // Fallback for mobile rows outside known table IDs
    if (!foundMobile) {
      const mobileRows = document.querySelectorAll('tr[rel^="outbound|"], tr[rel^="return|"]');
      if (mobileRows.length > 0) {
        foundMobile = true;
        for (const row of mobileRows) {
          const isCodeshare = isMobileCodeshare(row);
          const isSelectable = isMobileSelectable(row);
          const times = getMobileRowTimes(row);
          const isAllNegativeAvail = isMobileRowAllNegativeAvail(row);
          mobileGroups.push({
            rows: [row],
            isPartnerCodeshare: isCodeshare && !isSelectable,
            isAllNegativeAvail,
            depMinutes: times.depMinutes,
            arrMinutes: times.arrMinutes
          });
        }
      }
    }

    isMobileView = foundMobile;

    // 2. If no mobile tables found, scan for Desktop results tables
    if (!foundMobile) {
      const tables = document.querySelectorAll('table');
      for (const table of tables) {
        const hasFlightRow = table.querySelector('tr[id^="out"], tr[id^="in"]');
        if (!hasFlightRow) continue;

        const itineraries = scanDesktopTable(table);
        for (const item of itineraries) {
          desktopGroups.push(item);
        }

        ensureDesktopSortHeaders(table);
        const sortState = desktopSortStates.get(table);
        if (sortState && sortState.dir) {
          applyDesktopSort(table);
        }
      }
    }

    ensureQuickList();
    ensureFilterBar();
    updateDOM();
  }

  /**
   * Apply visibility and alternating shading to itineraries based on all active filters.
   */
  function updateDOM() {
    let visibleGroupIndex = 0;

    // Desktop itineraries
    for (const group of desktopGroups) {
      const isCodeshareHidden = filterCodeshareEnabled && group.isPartnerCodeshare;
      const isNegativeAvailHidden = filterNegativeAvailEnabled && group.isAllNegativeAvail;

      const isDepHidden =
        filterDepEnabled &&
        (group.depMinutes === null || group.depMinutes < filterDepMin || group.depMinutes > filterDepMax);

      const isArrHidden =
        filterArrEnabled &&
        (group.arrMinutes === null || group.arrMinutes < filterArrMin || group.arrMinutes > filterArrMax);

      const hide = isCodeshareHidden || isNegativeAvailHidden || isDepHidden || isArrHidden;

      if (hide) {
        for (const row of group.rows) {
          row.style.display = 'none';
        }
      } else {
        const targetClass = visibleGroupIndex % 2 === 0 ? 'rowColor1Search' : 'rowColor2';
        const removeClass = visibleGroupIndex % 2 === 0 ? 'rowColor2' : 'rowColor1Search';

        for (const row of group.rows) {
          row.style.display = '';
          row.classList.remove(removeClass);
          row.classList.add(targetClass);
        }
        visibleGroupIndex++;
      }
    }

    // Mobile itineraries
    for (const group of mobileGroups) {
      const isCodeshareHidden = filterCodeshareEnabled && group.isPartnerCodeshare;
      const isNegativeAvailHidden = filterNegativeAvailEnabled && group.isAllNegativeAvail;

      const isDepHidden =
        filterDepEnabled &&
        (group.depMinutes === null || group.depMinutes < filterDepMin || group.depMinutes > filterDepMax);

      const isArrHidden =
        filterArrEnabled &&
        (group.arrMinutes === null || group.arrMinutes < filterArrMin || group.arrMinutes > filterArrMax);

      const hide = isCodeshareHidden || isNegativeAvailHidden || isDepHidden || isArrHidden;

      for (const row of group.rows) {
        row.style.display = hide ? 'none' : '';
      }
    }

    // UI Updates based on view mode
    if (isMobileView) {
      updateIndicator();
    } else {
      if (containerEl) containerEl.style.display = 'none';
    }

    updateFilterBar();
  }

  // ── Quick List (Desktop Search Shortcut) ───────────────────────────────────

  const QUICK_LIST_DEP_KEY = 'tn_quick_dep';
  const QUICK_LIST_ARR_KEY = 'tn_quick_arr';
  const FLY_QUICK_LIST_DEP_KEY = 'tn_fly_quick_dep';
  const FLY_QUICK_LIST_ARR_KEY = 'tn_fly_quick_arr';

  let quickListContainer = null;

  function isFlySite() {
    return location.hostname.includes('fly.alaskasworld.com');
  }

  function getQuickListKeys() {
    if (isFlySite()) {
      return { depKey: FLY_QUICK_LIST_DEP_KEY, arrKey: FLY_QUICK_LIST_ARR_KEY };
    }
    return { depKey: QUICK_LIST_DEP_KEY, arrKey: QUICK_LIST_ARR_KEY };
  }

  function getStoredAirports() {
    const { depKey, arrKey } = getQuickListKeys();
    let dep = '';
    let arr = '';
    try {
      dep = (localStorage.getItem(depKey) || '').trim().toUpperCase();
      arr = (localStorage.getItem(arrKey) || '').trim().toUpperCase();
    } catch (e) {}
    return { dep, arr };
  }

  function saveStoredAirports(dep, arr) {
    const { depKey, arrKey } = getQuickListKeys();
    dep = (dep || '').trim().toUpperCase();
    arr = (arr || '').trim().toUpperCase();
    try {
      localStorage.setItem(depKey, dep);
      localStorage.setItem(arrKey, arr);
    } catch (e) {}
    try {
      if (typeof browser !== 'undefined' && browser.storage && browser.storage.local) {
        browser.storage.local.set({ [depKey]: dep, [arrKey]: arr });
      }
    } catch (e) {}
  }

  function clearStoredAirports() {
    const { depKey, arrKey } = getQuickListKeys();
    try {
      localStorage.removeItem(depKey);
      localStorage.removeItem(arrKey);
    } catch (e) {}
    try {
      if (typeof browser !== 'undefined' && browser.storage && browser.storage.local) {
        browser.storage.local.remove([depKey, arrKey]);
      }
    } catch (e) {}
  }

  function isMobileSite() {
    return (
      location.href.includes('/mobile/') ||
      Boolean(
        document.querySelector(
          '.ui-mobile, [data-role="page"], body.ui-mobile-viewport, link[href*="/mobile/"], script[src*="/mobile/"]'
        )
      )
    );
  }

  function triggerSearch() {
    // 1. Desktop primary: Search button in schedule / "Search all flights" section
    const searchLinks = Array.from(document.querySelectorAll('a.buttonLink'));
    const desktopSearch =
      searchLinks.find((a) => {
        const text = (a.textContent || '').trim().toLowerCase();
        const onclick = a.getAttribute('onclick') || '';
        return text === 'search' && (onclick.includes('schedule') || onclick.includes('searchAlert'));
      }) || searchLinks.find((a) => (a.textContent || '').trim().toLowerCase() === 'search');

    if (desktopSearch) {
      desktopSearch.click();
      return;
    }

    // 2. Mobile submit button / link
    const mobileBtn =
      document.querySelector(
        '#searchbtn, form input[type="submit"], form button[type="submit"], #search, #searchBtn, #btnSearch'
      ) ||
      Array.from(document.querySelectorAll('button, a.ui-btn, a, input[type="button"], input[type="submit"]')).find(
        (el) => {
          const txt = (el.textContent || el.value || '').trim().toLowerCase();
          return txt === 'search' || txt === 'search flights';
        }
      );

    if (mobileBtn) {
      mobileBtn.click();
      return;
    }

    // 3. Fallback: Submit the form
    const form =
      document.querySelector('form[action*="nonRevenueSearch"]') ||
      document.querySelector('form[action*="searchFlightsResults"]') ||
      document.querySelector('form[action*="searchFlights"]') ||
      document.querySelector('form');

    if (form) {
      if (typeof form.submit === 'function') {
        form.submit();
      } else {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    }
  }

  function formatFlightDate(d) {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
  }

  function getSearchDates() {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    return {
      todayStr: formatFlightDate(today),
      tomorrowStr: formatFlightDate(tomorrow)
    };
  }

  function executeQuickSearch(depCode, arrCode, dateStr) {
    if (isFlySite()) {
      const oneWayTab = document.getElementById('oneWayTab');
      if (oneWayTab && !oneWayTab.classList.contains('auro-active-menu')) {
        oneWayTab.click();
      }

      const homeletForm = document.getElementById('HomeletForm');
      if (!homeletForm) return;

      const fromInput = homeletForm.querySelector('input[name="from"]');
      const toInput = homeletForm.querySelector('input[name="to"]');
      const dateInput = homeletForm.querySelector('input[name="departureDate"]');

      if (fromInput) {
        fromInput.value = depCode;
        fromInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      if (toInput) {
        toInput.value = arrCode;
        toInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      if (dateInput) {
        dateInput.value = dateStr;
        dateInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      setTimeout(() => {
        const searchBtn = document.getElementById('btnOneWaySearchHome');
        if (searchBtn) {
          searchBtn.click();
        } else {
          homeletForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
      }, 60);
      return;
    }

    const isMobile = isMobileSite();
    const scope = (isMobile && document.querySelector('.ui-page-active')) || document;
    const fromInput =
      scope.querySelector('#fromAirport, input[name="fromAirport"]');
    const toInput =
      scope.querySelector('#toAirport, input[name="toAirport"]');
    const leaveDateInput =
      scope.querySelector('#leaveDate, input[name="leaveDate"]');

    if (fromInput) {
      fromInput.value = depCode;
      if (!isMobile) {
        fromInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      fromInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (toInput) {
      toInput.value = arrCode;
      if (!isMobile) {
        toInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      toInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    const pageJQ = (typeof window.wrappedJSObject !== 'undefined' && window.wrappedJSObject.$) || window.$;

    const oneWayRadio = scope.querySelector('input[name="tripWay"][value="oneWay"]');
    if (oneWayRadio && oneWayRadio.type === 'radio') {
      oneWayRadio.checked = true;
      oneWayRadio.click();
      oneWayRadio.dispatchEvent(new Event('change', { bubbles: true }));
      try {
        if (pageJQ) {
          pageJQ(oneWayRadio).prop('checked', true).checkboxradio('refresh');
        }
      } catch (e) {}
    }

    if (leaveDateInput) {
      leaveDateInput.value = dateStr;
      if (isMobile) {
        try {
          if (pageJQ && leaveDateInput.classList.contains('hasDatepicker')) {
            pageJQ(leaveDateInput).datepicker('setDate', dateStr);
          }
        } catch (e) {}
      } else {
        leaveDateInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      leaveDateInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (fromInput && toInput) {
      setTimeout(() => {
        triggerSearch();
      }, 60);
    } else if (isMobile) {
      // Mobile direct navigation fallback (e.g. from mobile search results page)
      const params = new URLSearchParams({
        searchType: 'schedule',
        activeMenu: 'nonRevenue',
        tripWay: 'oneWay',
        leaveTime: 'D',
        upgradedTN: 'true',
        fromAirport: depCode,
        toAirport: arrCode,
        leaveDate: dateStr
      });
      const targetUrl = new URL('searchFlightsResults.action?' + params.toString(), location.href).href;
      location.href = targetUrl;
    }
  }

  function renderQuickListUI() {
    if (!quickListContainer) return;
    quickListContainer.innerHTML = '';

    const { dep, arr } = getStoredAirports();
    const hasAirports = dep && arr;

    if (!hasAirports) {
      // ── State 1: Prominent Choose Airports Button & Form ─────────────────
      const linkRow = document.createElement('div');
      linkRow.className = 'tn-quick-link-row';

      const chooseLink = document.createElement('button');
      chooseLink.type = 'button';
      chooseLink.className = 'tn-quick-btn tn-quick-choose-btn';
      chooseLink.textContent = '+ Choose Airports (Quick Search)';
      chooseLink.title = 'Configure default departure and arrival airports for quick searches';
      linkRow.appendChild(chooseLink);
      quickListContainer.appendChild(linkRow);

      const formCard = document.createElement('div');
      formCard.className = 'tn-quick-form-card';
      formCard.style.display = 'none';

      formCard.innerHTML = `
        <label>Departure: <input type="text" class="inputTextCaps tn-quick-dep" maxlength="3" size="3"></label>
        <label>Arrival: <input type="text" class="inputTextCaps tn-quick-arr" maxlength="3" size="3"></label>
        <button type="button" class="tn-quick-btn-save">Save</button>
        <button type="button" class="tn-quick-btn-cancel">Cancel</button>
        <span class="tn-quick-error-msg" style="display: none;">Please enter 3-letter codes</span>
      `;

      quickListContainer.appendChild(formCard);

      const depInput = formCard.querySelector('.tn-quick-dep');
      const arrInput = formCard.querySelector('.tn-quick-arr');
      const saveBtn = formCard.querySelector('.tn-quick-btn-save');
      const cancelBtn = formCard.querySelector('.tn-quick-btn-cancel');
      const errorMsg = formCard.querySelector('.tn-quick-error-msg');

      chooseLink.addEventListener('click', (e) => {
        e.preventDefault();
        const isOpen = formCard.style.display !== 'none';
        formCard.style.display = isOpen ? 'none' : 'inline-flex';
        if (!isOpen) {
          depInput.focus();
        }
      });

      depInput.addEventListener('input', () => {
        depInput.value = depInput.value.toUpperCase();
        errorMsg.style.display = 'none';
      });

      arrInput.addEventListener('input', () => {
        arrInput.value = arrInput.value.toUpperCase();
        errorMsg.style.display = 'none';
      });

      depInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          arrInput.focus();
        }
      });

      arrInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveBtn.click();
        }
      });

      cancelBtn.addEventListener('click', () => {
        formCard.style.display = 'none';
        errorMsg.style.display = 'none';
        depInput.value = '';
        arrInput.value = '';
      });

      saveBtn.addEventListener('click', () => {
        const dVal = depInput.value.trim().toUpperCase();
        const aVal = arrInput.value.trim().toUpperCase();
        if (!/^[A-Z]{3}$/.test(dVal) || !/^[A-Z]{3}$/.test(aVal)) {
          errorMsg.style.display = 'inline';
          return;
        }
        saveStoredAirports(dVal, aVal);
        renderQuickListUI();
      });
    } else {
      // ── State 2: Four Route Buttons (Today & Tomorrow) & Edit Link ────
      const { todayStr, tomorrowStr } = getSearchDates();

      // Row 1: Today (current date)
      const todayRow = document.createElement('div');
      todayRow.className = 'tn-quick-row';

      const todayLabel = document.createElement('span');
      todayLabel.className = 'tn-quick-row-label';
      todayLabel.textContent = 'Today:';
      todayRow.appendChild(todayLabel);

      const btnToday1 = document.createElement('button');
      btnToday1.type = 'button';
      btnToday1.className = 'tn-quick-btn';
      btnToday1.textContent = `${dep} → ${arr}`;
      btnToday1.title = `Search ${dep} to ${arr} for today (${todayStr})`;
      btnToday1.addEventListener('click', (e) => {
        e.preventDefault();
        executeQuickSearch(dep, arr, todayStr);
      });

      const btnToday2 = document.createElement('button');
      btnToday2.type = 'button';
      btnToday2.className = 'tn-quick-btn';
      btnToday2.textContent = `${arr} → ${dep}`;
      btnToday2.title = `Search ${arr} to ${dep} for today (${todayStr})`;
      btnToday2.addEventListener('click', (e) => {
        e.preventDefault();
        executeQuickSearch(arr, dep, todayStr);
      });

      todayRow.appendChild(btnToday1);
      todayRow.appendChild(btnToday2);
      quickListContainer.appendChild(todayRow);

      // Row 2: Tomorrow (tomorrow's date, white with red text)
      const tomorrowRow = document.createElement('div');
      tomorrowRow.className = 'tn-quick-row';

      const tomorrowLabel = document.createElement('span');
      tomorrowLabel.className = 'tn-quick-row-label';
      tomorrowLabel.textContent = 'Tomorrow:';
      tomorrowRow.appendChild(tomorrowLabel);

      const btnTomorrow1 = document.createElement('button');
      btnTomorrow1.type = 'button';
      btnTomorrow1.className = 'tn-quick-btn tn-quick-btn-tomorrow';
      btnTomorrow1.textContent = `${dep} → ${arr}`;
      btnTomorrow1.title = `Search ${dep} to ${arr} for tomorrow (${tomorrowStr})`;
      btnTomorrow1.addEventListener('click', (e) => {
        e.preventDefault();
        executeQuickSearch(dep, arr, tomorrowStr);
      });

      const btnTomorrow2 = document.createElement('button');
      btnTomorrow2.type = 'button';
      btnTomorrow2.className = 'tn-quick-btn tn-quick-btn-tomorrow';
      btnTomorrow2.textContent = `${arr} → ${dep}`;
      btnTomorrow2.title = `Search ${arr} to ${dep} for tomorrow (${tomorrowStr})`;
      btnTomorrow2.addEventListener('click', (e) => {
        e.preventDefault();
        executeQuickSearch(arr, dep, tomorrowStr);
      });

      tomorrowRow.appendChild(btnTomorrow1);
      tomorrowRow.appendChild(btnTomorrow2);
      quickListContainer.appendChild(tomorrowRow);

      const linkRow = document.createElement('div');
      linkRow.className = 'tn-quick-link-row';

      const editLink = document.createElement('a');
      editLink.href = '#';
      editLink.className = 'tn-quick-link';
      editLink.textContent = 'Edit Airports';
      editLink.title = 'Change or delete your default airports';
      linkRow.appendChild(editLink);
      quickListContainer.appendChild(linkRow);

      const formCard = document.createElement('div');
      formCard.className = 'tn-quick-form-card';
      formCard.style.display = 'none';

      formCard.innerHTML = `
        <label>Departure: <input type="text" class="inputTextCaps tn-quick-dep" maxlength="3" size="3" value="${dep}"></label>
        <label>Arrival: <input type="text" class="inputTextCaps tn-quick-arr" maxlength="3" size="3" value="${arr}"></label>
        <button type="button" class="tn-quick-btn-save">Save</button>
        <button type="button" class="tn-quick-btn-delete">Delete</button>
        <button type="button" class="tn-quick-btn-cancel">Cancel</button>
        <span class="tn-quick-error-msg" style="display: none;">Please enter 3-letter codes</span>
      `;

      quickListContainer.appendChild(formCard);

      const depInput = formCard.querySelector('.tn-quick-dep');
      const arrInput = formCard.querySelector('.tn-quick-arr');
      const saveBtn = formCard.querySelector('.tn-quick-btn-save');
      const deleteBtn = formCard.querySelector('.tn-quick-btn-delete');
      const cancelBtn = formCard.querySelector('.tn-quick-btn-cancel');
      const errorMsg = formCard.querySelector('.tn-quick-error-msg');

      editLink.addEventListener('click', (e) => {
        e.preventDefault();
        const isOpen = formCard.style.display !== 'none';
        formCard.style.display = isOpen ? 'none' : 'inline-flex';
        if (!isOpen) {
          depInput.value = dep;
          arrInput.value = arr;
          depInput.focus();
        }
      });

      depInput.addEventListener('input', () => {
        depInput.value = depInput.value.toUpperCase();
        errorMsg.style.display = 'none';
      });

      arrInput.addEventListener('input', () => {
        arrInput.value = arrInput.value.toUpperCase();
        errorMsg.style.display = 'none';
      });

      depInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          arrInput.focus();
        }
      });

      arrInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveBtn.click();
        }
      });

      cancelBtn.addEventListener('click', () => {
        formCard.style.display = 'none';
        errorMsg.style.display = 'none';
      });

      deleteBtn.addEventListener('click', () => {
        clearStoredAirports();
        renderQuickListUI();
      });

      saveBtn.addEventListener('click', () => {
        const dVal = depInput.value.trim().toUpperCase();
        const aVal = arrInput.value.trim().toUpperCase();
        if (!/^[A-Z]{3}$/.test(dVal) || !/^[A-Z]{3}$/.test(aVal)) {
          errorMsg.style.display = 'inline';
          return;
        }
        saveStoredAirports(dVal, aVal);
        renderQuickListUI();
      });
    }
  }

  function ensureQuickList() {
    if (isFlySite()) {
      if (document.getElementById('tn-quick-list-container')) return;

      const homelet = document.querySelector('.homelet');
      const homeletForm = document.getElementById('HomeletForm');
      if (!homelet || !homeletForm) return;

      const fromInput = homeletForm.querySelector('input[name="from"]');
      const toInput = homeletForm.querySelector('input[name="to"]');
      if (!fromInput || !toInput) return;

      quickListContainer = document.createElement('div');
      quickListContainer.id = 'tn-quick-list-container';
      quickListContainer.classList.add('tn-quick-fly');

      const searchMenu = homelet.querySelector('ul.homelet-menu');
      if (searchMenu && searchMenu.parentElement === homelet) {
        homelet.insertBefore(quickListContainer, searchMenu);
      } else {
        homelet.insertAdjacentElement('afterbegin', quickListContainer);
      }

      renderQuickListUI();
      return;
    }

    const isMobile = isMobileSite();
    const activePage = document.querySelector('.ui-page-active, [data-role="page"]');
    const existing = document.getElementById('tn-quick-list-container');

    if (existing) {
      if (activePage && !activePage.contains(existing)) {
        existing.remove();
      } else {
        return;
      }
    }

    const scope = (isMobile && activePage) || document;
    const fromInput =
      scope.querySelector('#fromAirport, input[name="fromAirport"]');
    const toInput =
      scope.querySelector('#toAirport, input[name="toAirport"]');

    // Require the search form's origin and destination inputs on both desktop and mobile
    if (!fromInput || !toInput) return;

    // Insertion targets
    const resultsTop = document.querySelector('table.resultsTop');
    const formContainer = document.querySelector('div.formContainer');
    const searchForm = fromInput.closest('form');

    if (!isMobile && !resultsTop && !formContainer && !searchForm) return;

    quickListContainer = document.createElement('div');
    quickListContainer.id = 'tn-quick-list-container';
    if (isMobile) {
      quickListContainer.classList.add('tn-quick-mobile');
    }

    if (resultsTop && resultsTop.parentElement) {
      resultsTop.insertAdjacentElement('afterend', quickListContainer);
    } else if (formContainer && formContainer.parentElement) {
      formContainer.parentElement.insertBefore(quickListContainer, formContainer);
    } else if (searchForm) {
      searchForm.insertAdjacentElement('beforebegin', quickListContainer);
    } else {
      document.body.insertAdjacentElement('afterbegin', quickListContainer);
    }

    renderQuickListUI();
  }

  // Sync with browser.storage.local if available asynchronously
  try {
    if (typeof browser !== 'undefined' && browser.storage && browser.storage.local) {
      const { depKey, arrKey } = getQuickListKeys();
      browser.storage.local
        .get([depKey, arrKey])
        .then((res) => {
          if (res && res[depKey] && res[arrKey]) {
            const current = getStoredAirports();
            if (!current.dep || !current.arr) {
              localStorage.setItem(depKey, res[depKey]);
              localStorage.setItem(arrKey, res[arrKey]);
              renderQuickListUI();
            }
          }
        })
        .catch(() => {});
    }
  } catch (e) {}

  // ── Dynamic updates & MutationObserver ──────────────────────────────────────

  let debounceTimer = null;
  function scheduleScan() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(scanAndFilter, 250);
  }

  function setupObserver() {
    const observer = new MutationObserver((mutations) => {
      let shouldScan = false;
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            if (
              node.id === 'tn-codeshare-container' ||
              node.id === 'tn-filter-bar' ||
              node.id === 'tn-quick-list-container'
            ) {
              continue;
            }

            const currentQL = document.getElementById('tn-quick-list-container');
            if (!currentQL) {
              ensureQuickList();
            } else {
              const activePage = document.querySelector('.ui-page-active, [data-role="page"]');
              if (activePage && !activePage.contains(currentQL)) {
                ensureQuickList();
              }
            }

            if (
              !isFlySite() &&
              (node.tagName === 'TR' ||
                node.tagName === 'TABLE' ||
                (node.querySelector &&
                  node.querySelector(
                    'tr[id^="out"], tr[id^="in"], tr[rel^="outbound|"], tr[rel^="return|"], #outboundflightstable, #returnflightstable'
                  )))
            ) {
              shouldScan = true;
              break;
            }
          }
        }
        if (shouldScan) break;
      }

      if (shouldScan) scheduleScan();
    });

    observerInstance = observer;
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ── Initialization ──────────────────────────────────────────────────────────

  function init() {
    ensureQuickList();
    if (!isFlySite()) {
      scanAndFilter();
      // jQuery Mobile page transition listeners
      document.addEventListener('pageshow', ensureQuickList);
      document.addEventListener('pagecontainershow', ensureQuickList);
    }
    setupObserver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

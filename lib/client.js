window.__ModuleLoader__.load({id:"@caiqy/dsh-subagent-registry",factory:(require)=>{const __PRESETS_CSS__="/* src/client/PresetsPage.module.css */\n.PresetsPage_page {\n  box-sizing: border-box;\n  container-type: inline-size;\n  height: 100%;\n  min-width: 0;\n  overflow: auto;\n  padding: 28px clamp(16px, 4vw, 48px) 48px;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n}\n.PresetsPage_content {\n  width: 100%;\n  max-width: 880px;\n  margin-inline: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 24px;\n}\n.PresetsPage_header {\n  display: flex;\n  justify-content: space-between;\n  align-items: flex-start;\n  gap: 16px;\n}\n.PresetsPage_headingGroup {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 8px;\n}\n.PresetsPage_title {\n  margin: 0;\n  font-size: 20px;\n  line-height: 1.4;\n  font-weight: 600;\n  overflow-wrap: anywhere;\n}\n.PresetsPage_title:focus {\n  outline: none;\n}\n.PresetsPage_actions,\n.PresetsPage_rowActions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n}\n.PresetsPage_action {\n  min-height: 32px;\n  height: 32px;\n  padding: 0 12px;\n  font-size: 13px;\n  border-radius: var(--dsw-radius-md);\n  white-space: nowrap;\n  transition: all 0.15s ease;\n}\n.PresetsPage_action:focus-visible {\n  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));\n  outline-offset: 2px;\n}\n.PresetsPage_directory {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 12px 16px;\n  background: var(--dsw-alias-bg-layer-1);\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-md);\n}\n.PresetsPage_directoryHeader {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n.PresetsPage_directoryIcon {\n  flex: none;\n  color: var(--dsw-alias-brand-primary);\n  opacity: 0.9;\n}\n.PresetsPage_directoryPath {\n  margin: 0;\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    Monaco,\n    Consolas,\n    monospace;\n  font-size: 12.5px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-primary);\n  overflow-wrap: anywhere;\n}\n.PresetsPage_hint,\n.PresetsPage_status {\n  margin: 0;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 13px;\n  line-height: 1.6;\n  overflow-wrap: anywhere;\n}\n.PresetsPage_list {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n.PresetsPage_card,\n.PresetsPage_row {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  padding: 18px 20px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-lg, 12px);\n  background: var(--dsw-alias-bg-layer-1);\n  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);\n  transition:\n    border-color 0.18s ease,\n    background-color 0.18s ease,\n    box-shadow 0.18s ease,\n    transform 0.18s ease;\n}\n.PresetsPage_card:hover,\n.PresetsPage_row:hover {\n  border-color: var(--dsw-alias-border-l3);\n  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);\n  transform: translateY(-1px);\n}\n.PresetsPage_card[data-state=error],\n.PresetsPage_row[data-state=error] {\n  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent);\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 2%, var(--dsw-alias-bg-layer-1));\n}\n.PresetsPage_card[data-state=error]:hover,\n.PresetsPage_row[data-state=error]:hover {\n  border-color: var(--dsw-alias-state-error-primary);\n}\n.PresetsPage_card[data-state=disabled],\n.PresetsPage_row[data-state=disabled] {\n  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1));\n}\n.PresetsPage_card[data-state=disabled] .PresetsPage_avatar,\n.PresetsPage_row[data-state=disabled] .PresetsPage_avatar {\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-tertiary);\n  border-color: var(--dsw-alias-border-l1);\n}\n.PresetsPage_card[data-state=disabled] .PresetsPage_cardTitle,\n.PresetsPage_card[data-state=disabled] .PresetsPage_description,\n.PresetsPage_card[data-state=disabled] .PresetsPage_cardMeta {\n  opacity: 0.65;\n}\n.PresetsPage_cardHeader {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 16px;\n  min-width: 0;\n}\n.PresetsPage_cardIdentity {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-width: 0;\n  flex: 1;\n}\n.PresetsPage_avatar {\n  flex: none;\n  width: 38px;\n  height: 38px;\n  border-radius: var(--dsw-radius-md, 8px);\n  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-2));\n  color: var(--dsw-alias-brand-primary);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent);\n  font-size: 15px;\n  font-weight: 600;\n  user-select: none;\n  transition: transform 0.18s ease;\n}\n.PresetsPage_card:hover .PresetsPage_avatar,\n.PresetsPage_row:hover .PresetsPage_avatar {\n  transform: scale(1.05);\n}\n.PresetsPage_avatarError {\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, var(--dsw-alias-bg-layer-2));\n  color: var(--dsw-alias-state-error-primary);\n  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, transparent);\n}\n.PresetsPage_avatarIcon {\n  width: 18px;\n  height: 18px;\n}\n.PresetsPage_titleArea {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n  flex: 1;\n}\n.PresetsPage_titleRow,\n.PresetsPage_rowHeading {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n.PresetsPage_cardTitle,\n.PresetsPage_rowTitle {\n  margin: 0;\n  font-size: 15px;\n  line-height: 1.4;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n  overflow-wrap: anywhere;\n}\n.PresetsPage_filePill,\n.PresetsPage_identifier {\n  margin: 0;\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    Monaco,\n    Consolas,\n    monospace;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-secondary);\n  background: var(--dsw-alias-bg-layer-2);\n  padding: 1px 7px;\n  border-radius: var(--dsw-radius-sm, 4px);\n  border: 1px solid var(--dsw-alias-border-l1);\n  white-space: nowrap;\n}\n.PresetsPage_statusBadge,\n.PresetsPage_badge {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  border-radius: 999px;\n  padding: 1px 8px;\n  font-size: 11px;\n  line-height: 16px;\n  font-weight: 500;\n  white-space: nowrap;\n}\n.PresetsPage_statusDot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n}\n.PresetsPage_statusBadge[data-status=ready] {\n  color: var(--dsw-alias-state-success-primary);\n  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 25%, transparent);\n}\n.PresetsPage_statusBadge[data-status=ready] .PresetsPage_statusDot {\n  background: var(--dsw-alias-state-success-primary);\n}\n.PresetsPage_statusBadge[data-status=error] {\n  color: var(--dsw-alias-state-error-primary);\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 25%, transparent);\n}\n.PresetsPage_statusBadge[data-status=error] .PresetsPage_statusDot {\n  background: var(--dsw-alias-state-error-primary);\n}\n.PresetsPage_statusBadge[data-status=unstructured] {\n  color: var(--dsw-alias-state-warn-primary);\n  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent);\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 25%, transparent);\n}\n.PresetsPage_statusBadge[data-status=unstructured] .PresetsPage_statusDot {\n  background: var(--dsw-alias-state-warn-primary);\n}\n.PresetsPage_statusBadge[data-status=disabled] {\n  color: var(--dsw-alias-label-tertiary);\n  background: var(--dsw-alias-bg-layer-2);\n  border: 1px solid var(--dsw-alias-border-l1);\n}\n.PresetsPage_statusBadge[data-status=disabled] .PresetsPage_statusDot {\n  background: var(--dsw-alias-label-tertiary);\n}\n.PresetsPage_cardActions,\n.PresetsPage_rowActions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  flex: none;\n}\n.PresetsPage_actionDivider {\n  width: 1px;\n  height: 18px;\n  background: var(--dsw-alias-border-l1);\n  margin-inline: 2px;\n  flex: none;\n}\n.PresetsPage_danger {\n  color: var(--dsw-alias-label-secondary);\n}\n.PresetsPage_danger:hover:not(:disabled) {\n  color: var(--dsw-alias-state-error-primary) !important;\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent) !important;\n  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, transparent) !important;\n}\n.PresetsPage_danger:focus-visible {\n  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-state-error-primary);\n  outline-offset: 2px;\n}\n.PresetsPage_cardBody,\n.PresetsPage_rowContent {\n  min-width: 0;\n}\n.PresetsPage_description {\n  margin: 0;\n  font-size: 13.5px;\n  line-height: 1.6;\n  color: var(--dsw-alias-label-secondary);\n  overflow-wrap: anywhere;\n  white-space: pre-wrap;\n}\n.PresetsPage_description[data-empty=true] {\n  color: var(--dsw-alias-label-tertiary);\n  font-style: italic;\n}\n.PresetsPage_cardErrorBox {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 10px 12px;\n  border-radius: var(--dsw-radius-md, 6px);\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1));\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 22%, transparent);\n}\n.PresetsPage_cardErrorHeader {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--dsw-alias-state-error-primary);\n}\n.PresetsPage_cardErrorText {\n  margin: 0;\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    Monaco,\n    Consolas,\n    monospace;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--dsw-alias-state-error-primary);\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.PresetsPage_unstructuredNotice {\n  margin: 6px 0 0;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--dsw-alias-state-warn-primary);\n}\n.PresetsPage_cardMeta {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  padding-top: 10px;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n}\n.PresetsPage_metaChip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 24px;\n  padding: 0 9px;\n  border-radius: 999px;\n  font-size: 12px;\n  line-height: 18px;\n  background: var(--dsw-alias-bg-layer-2);\n  border: 1px solid var(--dsw-alias-border-l1);\n  color: var(--dsw-alias-label-secondary);\n  transition: all 0.15s ease;\n}\n.PresetsPage_chipIcon {\n  flex: none;\n  opacity: 0.8;\n}\n.PresetsPage_chipLabel {\n  opacity: 0.85;\n}\n.PresetsPage_chipValue {\n  font-weight: 500;\n  color: var(--dsw-alias-label-primary);\n}\n.PresetsPage_metaChip[data-kind=model] {\n  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--dsw-alias-bg-layer-2));\n}\n.PresetsPage_metaChip[data-kind=thinking] {\n  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-2));\n  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);\n}\n.PresetsPage_metaChip[data-kind=thinking] .PresetsPage_chipIcon {\n  color: var(--dsw-alias-brand-primary);\n  opacity: 1;\n}\n.PresetsPage_metaChip[data-kind=thinking] .PresetsPage_chipLabel {\n  color: var(--dsw-alias-brand-primary);\n  font-weight: 500;\n}\n.PresetsPage_metaChip[data-kind=thinking][data-active=true] {\n  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);\n  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 32%, transparent);\n  color: var(--dsw-alias-brand-primary);\n}\n.PresetsPage_metaChip[data-kind=thinking][data-active=true] .PresetsPage_chipValue {\n  color: var(--dsw-alias-brand-primary);\n  font-weight: 600;\n}\n.PresetsPage_metaChip[data-kind=thinking][data-level=off] {\n  opacity: 0.65;\n  background: var(--dsw-alias-bg-layer-2);\n  border-color: var(--dsw-alias-border-l1);\n}\n.PresetsPage_metaChip[data-kind=thinking][data-level=off] .PresetsPage_chipIcon,\n.PresetsPage_metaChip[data-kind=thinking][data-level=off] .PresetsPage_chipLabel,\n.PresetsPage_metaChip[data-kind=thinking][data-level=off] .PresetsPage_chipValue {\n  color: var(--dsw-alias-label-tertiary);\n}\n.PresetsPage_metaChip[data-kind=background] {\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, var(--dsw-alias-bg-layer-2));\n  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 22%, transparent);\n  color: var(--dsw-alias-state-business-primary);\n}\n.PresetsPage_metaChip[data-kind=background] .PresetsPage_chipIcon,\n.PresetsPage_metaChip[data-kind=background] .PresetsPage_chipValue {\n  color: var(--dsw-alias-state-business-primary);\n}\n.PresetsPage_metaChip[data-kind=deep] {\n  background: var(--dsw-alias-bg-layer-2);\n  border-color: var(--dsw-alias-border-l1);\n}\n.PresetsPage_metaChip[data-kind=rounds] {\n  background: var(--dsw-alias-bg-layer-2);\n  border-color: var(--dsw-alias-border-l1);\n}\n.PresetsPage_errorSummary,\n.PresetsPage_diagnostic,\n.PresetsPage_catalogError {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 8px;\n  padding: 16px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n  min-width: 0;\n}\n.PresetsPage_errorSummary:focus,\n.PresetsPage_errorLink:focus-visible {\n  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));\n  outline-offset: 3px;\n}\n.PresetsPage_errorTitle {\n  margin: 0;\n  font-weight: 500;\n  color: var(--dsw-alias-state-error-primary);\n}\n.PresetsPage_errorText,\n.PresetsPage_fieldError {\n  margin: 0;\n  color: var(--dsw-alias-state-error-primary);\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  font-size: 13px;\n  line-height: 1.6;\n}\n.PresetsPage_errorLink {\n  color: var(--dsw-alias-label-primary);\n  font-size: 13px;\n}\n.PresetsPage_notice {\n  margin: 0;\n  color: var(--dsw-alias-state-success-primary);\n  overflow-wrap: anywhere;\n}\n.PresetsPage_empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  text-align: center;\n  gap: 12px;\n  padding: 48px 24px;\n  background: var(--dsw-alias-bg-layer-1);\n  border: 1px dashed var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-lg, 12px);\n}\n.PresetsPage_emptyIcon {\n  width: 44px;\n  height: 44px;\n  color: var(--dsw-alias-label-tertiary);\n  margin-bottom: 2px;\n}\n.PresetsPage_emptyTitle {\n  margin: 0;\n  font-size: 16px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n}\n.PresetsPage_empty .PresetsPage_hint {\n  max-width: 360px;\n  margin-bottom: 4px;\n}\n.PresetsPage_form {\n  display: flex;\n  flex-direction: column;\n  gap: 24px;\n  min-width: 0;\n}\n.PresetsPage_field {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  min-width: 0;\n}\n.PresetsPage_fieldHeader {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 8px;\n}\n.PresetsPage_toggleCustom {\n  background: none;\n  border: none;\n  padding: 0;\n  font: inherit;\n  font-size: 12px;\n  color: var(--dsw-alias-brand-primary);\n  cursor: pointer;\n  text-decoration: underline;\n}\n.PresetsPage_toggleCustom:hover {\n  opacity: 0.8;\n}\n.PresetsPage_label {\n  font-size: 14px;\n  line-height: 1.5;\n  font-weight: 500;\n}\n.PresetsPage_input {\n  width: 100%;\n  min-width: 0;\n  box-sizing: border-box;\n  min-height: 36px;\n}\n.PresetsPage_input:focus-within {\n  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));\n  outline-offset: 3px;\n}\n.PresetsPage_field[data-state=error] .PresetsPage_input {\n  border-color: var(--dsw-alias-state-error-primary);\n}\n.PresetsPage_field[data-state=disabled] .PresetsPage_input {\n  opacity: 0.5;\n}\n.PresetsPage_control {\n  width: 100%;\n  min-width: 0;\n  box-sizing: border-box;\n  padding: 10px 12px;\n  color: var(--dsw-alias-label-primary);\n  background: var(--dsw-alias-bg-layer-1);\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-md);\n  font: inherit;\n  font-size: 14px;\n  line-height: 1.6;\n}\n.PresetsPage_control:hover:not(:disabled) {\n  border-color: var(--dsw-alias-border-l4);\n}\n.PresetsPage_control:focus-visible,\n.PresetsPage_advancedToggle:focus-visible {\n  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));\n  outline-offset: 3px;\n}\n.PresetsPage_control:disabled {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n.PresetsPage_field[data-state=error] .PresetsPage_control {\n  border-color: var(--dsw-alias-state-error-primary);\n}\n.PresetsPage_body,\n.PresetsPage_source {\n  resize: vertical;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  min-height: 240px;\n}\n.PresetsPage_source {\n  min-height: 400px;\n}\n.PresetsPage_advanced {\n  border-top: 1px solid var(--dsw-alias-border-l1);\n}\n.PresetsPage_advancedToggle {\n  cursor: pointer;\n  padding-block: 16px;\n  font-size: 14px;\n  font-weight: 500;\n}\n.PresetsPage_advancedFields {\n  display: flex;\n  flex-direction: column;\n  gap: 24px;\n  padding-bottom: 8px;\n}\n.PresetsPage_formFooter {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 16px;\n  padding-top: 16px;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n}\n.PresetsPage_confirmText {\n  margin: 0 0 16px;\n  line-height: 1.6;\n  overflow-wrap: anywhere;\n}\n.PresetsPage_sections {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: stretch;\n  gap: 8px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n.PresetsPage_sectionLink,\n.PresetsPage_command {\n  box-sizing: border-box;\n  min-height: 40px;\n  padding: 8px 12px;\n  background: transparent;\n  cursor: pointer;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 14px;\n  line-height: 1.5;\n  overflow-wrap: anywhere;\n  border: 0;\n}\n.PresetsPage_sectionLink {\n  border-bottom: 2px solid transparent;\n  color: var(--dsw-alias-label-secondary);\n}\n.PresetsPage_sectionLink[aria-pressed=true] {\n  border-color: var(--dsw-alias-brand-primary);\n  color: var(--dsw-alias-label-primary);\n  font-weight: 600;\n}\n.PresetsPage_command {\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--dsw-radius-md);\n}\n.PresetsPage_command[data-primary] {\n  border-color: var(--dsw-alias-brand-primary);\n  font-weight: 600;\n}\n.PresetsPage_sectionLink:hover:enabled,\n.PresetsPage_command:hover:enabled,\n.PresetsPage_runToggle:hover {\n  background: var(--dsw-alias-bg-layer-2);\n}\n.PresetsPage_sectionLink:disabled,\n.PresetsPage_command:disabled {\n  opacity: .6;\n  cursor: not-allowed;\n}\n.PresetsPage_sectionLink:focus-visible,\n.PresetsPage_command:focus-visible,\n.PresetsPage_runToggle:focus-visible,\n.PresetsPage_toggleRow input:focus-visible {\n  outline: 2px solid var(--dsw-alias-brand-primary);\n  outline-offset: 2px;\n}\n.PresetsPage_policyGroup {\n  display: grid;\n  gap: 12px;\n  min-inline-size: 0;\n  padding: 0;\n  margin: 0;\n  border: 0;\n}\n.PresetsPage_policyGroup legend {\n  margin-bottom: 8px;\n  font-size: 15px;\n  font-weight: 600;\n  padding: 0;\n}\n.PresetsPage_policyGroup textarea {\n  resize: vertical;\n  min-height: 72px;\n}\n.PresetsPage_toggleRow {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 14px;\n  min-height: 32px;\n  cursor: pointer;\n}\n.PresetsPage_toggleRow input {\n  margin: 0;\n  width: 16px;\n  height: 16px;\n  accent-color: var(--dsw-alias-brand-primary);\n}\n.PresetsPage_columns {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));\n  gap: 16px;\n}\n.PresetsPage_workspace {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px;\n  align-items: end;\n}\n.PresetsPage_workspace .PresetsPage_field {\n  flex: 1 1 16rem;\n}\n.PresetsPage_run {\n  min-width: 0;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n  overflow-wrap: anywhere;\n}\n.PresetsPage_run h3 {\n  padding-top: 12px;\n}\n.PresetsPage_runToggle {\n  cursor: pointer;\n  padding-block: 12px;\n  font-size: 14px;\n  line-height: 1.5;\n}\n.PresetsPage_metrics {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));\n  gap: 12px;\n  margin-block: 12px;\n}\n.PresetsPage_metrics dt {\n  font-size: 13px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-secondary);\n}\n.PresetsPage_metrics dd {\n  margin: 2px 0 0;\n  font-size: 14px;\n  font-variant-numeric: tabular-nums;\n}\n.PresetsPage_metrics code {\n  user-select: text;\n}\n@media (pointer: coarse) {\n  .PresetsPage_command,\n  .PresetsPage_sectionLink,\n  .PresetsPage_toggleRow,\n  .PresetsPage_policyGroup .PresetsPage_control,\n  .PresetsPage_workspace .PresetsPage_control {\n    min-height: 48px;\n  }\n  .PresetsPage_control {\n    font-size: max(1rem, 16px);\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .PresetsPage_action,\n  .PresetsPage_card,\n  .PresetsPage_avatar {\n    transition: none;\n  }\n  .PresetsPage_card:hover,\n  .PresetsPage_card:hover .PresetsPage_avatar {\n    transform: none;\n  }\n}\n@media (max-width: 640px) {\n  .PresetsPage_page {\n    padding-top: 20px;\n  }\n}\n@container (max-width: 640px) {\n  .PresetsPage_header {\n    flex-direction: column;\n    gap: 16px;\n  }\n  .PresetsPage_header .PresetsPage_actions {\n    width: 100%;\n  }\n  .PresetsPage_cardHeader {\n    flex-direction: column;\n    gap: 12px;\n  }\n  .PresetsPage_cardActions,\n  .PresetsPage_rowActions {\n    width: 100%;\n    justify-content: flex-end;\n  }\n  .PresetsPage_action,\n  .PresetsPage_input {\n    min-height: 38px;\n  }\n  .PresetsPage_formFooter {\n    align-items: flex-start;\n  }\n  .PresetsPage_formFooter .PresetsPage_actions {\n    width: 100%;\n  }\n}\n";const module={exports:{}};const exports=module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  PANEL_ID: () => PANEL_ID,
  PANEL_LABEL: () => PANEL_LABEL,
  SubagentIcon: () => SubagentIcon,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react3 = require("react");

// src/preset-contract.ts
var PRESETS_CHANNEL = "/api";
var PRESETS_ENDPOINT_PREFIX = "subagent-presets/";
var PRESET_KEYS = ["name", "display_name", "description", "model", "thinking", "deep", "background", "maxRounds"];

// src/client/PresetsPage.tsx
var import_react2 = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/strings.ts
var LANGUAGES = ["zh", "en", "ru"];
var zh = {
  titles: { create: "\u65B0\u5EFA\u5B50\u667A\u80FD\u4F53", copy: "\u590D\u5236\u5B50\u667A\u80FD\u4F53", edit: "\u7F16\u8F91\u5B50\u667A\u80FD\u4F53", repair: "\u539F\u6587\u4FEE\u590D" },
  labels: { name: "\u5185\u90E8\u540D\u79F0", display_name: "\u663E\u793A\u540D", description: "\u804C\u8D23\u63CF\u8FF0", model: "\u6A21\u578B", thinking: "\u601D\u8003\u5F3A\u5EA6", deep: "\u6DF1\u5EA6", background: "\u540E\u53F0\u8FD0\u884C", maxRounds: "\u8F6E\u6570\u4E0A\u9650", body: "\u7CFB\u7EDF\u63D0\u793A\u8BCD", source: "\u5B8C\u6574 Markdown \u539F\u6587" },
  backToList: "\u8FD4\u56DE\u5217\u8868",
  agentsTitle: "\u5B50\u667A\u80FD\u4F53",
  copiedFrom: (id) => `\u590D\u5236\u81EA ${id}.md\uFF0C\u4FDD\u5B58\u4E3A\u65B0\u6587\u4EF6\u3002`,
  refreshing: "\u6B63\u5728\u5237\u65B0\u2026",
  refresh: "\u5237\u65B0",
  createAgent: "\u65B0\u5EFA\u5B50\u667A\u80FD\u4F53",
  directory: (path) => `\u76EE\u5F55\uFF1A${path}`,
  directoryHint: "\u6307\u5411\u6B64\u76EE\u5F55\u7684 profile \u5171\u4EAB\u9884\u8BBE\u3002\u4FEE\u6539\u5C06\u7528\u4E8E\u540E\u7EED\u8C03\u7528\uFF0C\u5DF2\u8FD0\u884C\u7684\u4EFB\u52A1\u4FDD\u6301\u539F\u63D0\u793A\u8BCD\u3002",
  errorActionIncomplete: "\u64CD\u4F5C\u672A\u5B8C\u6210",
  errorReadFailed: "\u8BFB\u53D6\u5931\u8D25",
  checkField: (label) => `\u68C0\u67E5${label}`,
  goToRepair: "\u8F6C\u5230\u539F\u6587\u4FEE\u590D",
  loadingPresets: "\u6B63\u5728\u8BFB\u53D6\u9884\u8BBE\u76EE\u5F55\u2026",
  refreshFailed: (hasList) => `\u672A\u80FD\u8BFB\u53D6\u6700\u65B0\u76EE\u5F55\u3002\u8BF7\u68C0\u67E5\u4E0A\u65B9\u9519\u8BEF\u540E\u5237\u65B0${hasList ? "\uFF1B\u4E0B\u65B9\u4FDD\u7559\u4E0A\u6B21\u8BFB\u53D6\u7684\u5217\u8868\u3002" : "\u3002"}`,
  emptyTitle: "\u6B64\u76EE\u5F55\u6682\u65E0\u5B50\u667A\u80FD\u4F53",
  emptyHint: "\u521B\u5EFA\u4E00\u4E2A\u5B50\u667A\u80FD\u4F53\uFF0C\u586B\u5199\u5B83\u7684\u804C\u8D23\u548C\u7CFB\u7EDF\u63D0\u793A\u8BCD\u3002",
  inheritDefault: "\u7EE7\u627F\u9ED8\u8BA4",
  inheritDefaultRoute: (route) => `\u7EE7\u627F\u9ED8\u8BA4 (${route})`,
  inheritDefaultWithNote: (note) => `\u7EE7\u627F\u9ED8\u8BA4${note}`,
  thinkingHint: "\u7559\u7A7A\u7EE7\u627F\u5F53\u524D\u90E8\u7F72\u7684\u601D\u8003\u8BBE\u7F6E\u3002",
  thinkingHintEfforts: (efforts) => `\u7559\u7A7A\u7EE7\u627F\u5F53\u524D\u90E8\u7F72\u7684\u601D\u8003\u8BBE\u7F6E\u3002\u5F53\u524D\u6A21\u578B\u53EF\u7528\uFF1A${efforts}\u3002`,
  thinkingInheritDeployment: "\u7EE7\u627F\u5F53\u524D\u90E8\u7F72\u7684\u601D\u8003\u8BBE\u7F6E",
  thinkingUnlisted: (id) => `${id} (\u672A\u5728\u5217\u8868\u4E2D)`,
  thinkingUnsupportedOption: "\u4E0D\u652F\u6301\u601D\u8003\u5F3A\u5EA6\uFF08\u7EE7\u627F/\u5173\u95ED\uFF09",
  thinkingUnsupportedValue: (id) => `${id} (\u8BE5\u6A21\u578B\u4E0D\u652F\u6301)`,
  thinkingUnsupportedHint: (model) => `\u5F53\u524D\u6A21\u578B\uFF08${model}\uFF09\u4E0D\u652F\u6301\u601D\u8003\u5F3A\u5EA6\u8BBE\u7F6E\u3002`,
  thinkingLoading: "\u6B63\u5728\u52A0\u8F7D\u53EF\u7528\u601D\u8003\u5F3A\u5EA6\u2026",
  thinkingFallbackHint: "\u672A\u5728\u6A21\u578B\u76EE\u5F55\u4E2D\u627E\u5230\u8BE5\u6A21\u578B\uFF0C\u63D0\u4F9B\u6807\u51C6\u601D\u8003\u5F3A\u5EA6\u9009\u9879\u3002",
  statusBadgeError: "\u6587\u4EF6\u9519\u8BEF",
  statusBadgeReady: "\u53EF\u7528",
  statusBadgeRaw: "\u539F\u6587\u7F16\u8F91",
  statusBadgeDisabled: "\u5DF2\u505C\u7528",
  editAria: (id, isError) => `${isError ? "\u4FEE\u590D" : "\u7F16\u8F91"} ${id}`,
  copyAria: (id) => `\u590D\u5236 ${id}`,
  deleteAria: (id) => `\u5220\u9664 ${id}.md`,
  toggleAria: (id, currentlyEnabled) => `${currentlyEnabled ? "\u505C\u7528" : "\u542F\u7528"} ${id}`,
  copyAction: "\u590D\u5236",
  editAction: "\u7F16\u8F91",
  deleteAction: "\u5220\u9664",
  enableHint: "\u542F\u7528\u6B64\u5B50\u667A\u80FD\u4F53\uFF0C\u4F7F\u5176\u51FA\u73B0\u5728\u6D3E\u53D1\u540D\u518C\u4E2D",
  disableHint: "\u505C\u7528\u6B64\u5B50\u667A\u80FD\u4F53\uFF08\u4EC5\u4ECE\u6D3E\u53D1\u540D\u518C\u9690\u85CF\uFF0C\u4E0D\u4F1A\u5220\u9664\u6587\u4EF6\uFF09",
  parseError: "\u914D\u7F6E\u89E3\u6790\u5F02\u5E38",
  descriptionEmpty: "\u672A\u586B\u5199\u804C\u8D23\u63CF\u8FF0",
  unstructuredNotice: "\u6B64\u6587\u4EF6\u9700\u8981\u901A\u8FC7\u539F\u6587\u7F16\u8F91\u4FDD\u7559\u7ED3\u6784\u3002",
  modelRouteTitle: (value) => `\u6A21\u578B\u8DEF\u7531\uFF1A${value}`,
  modelChipLabel: "\u6A21\u578B\uFF1A",
  thinkingChipTitle: (value) => `\u601D\u8003\u5F3A\u5EA6\uFF1A${value}`,
  thinkingChipLabel: "\u601D\u8003\u5F3A\u5EA6\uFF1A",
  backgroundContinuousTitle: "\u540E\u53F0\u53EF\u6301\u7EED\u4F1A\u8BDD",
  backgroundOnceTitle: "\u524D\u53F0\u4E00\u6B21\u6027\u8FD0\u884C",
  backgroundContinuous: "\u540E\u53F0\u53EF\u6301\u7EED",
  backgroundForeground: "\u524D\u53F0\u8FD0\u884C",
  deepLeafTitle: "\u53F6\u5B50\u8282\u70B9\uFF1A\u7981\u6B62\u6D3E\u53D1\u5B50\u4EE3\u7406",
  deepDispatchTitle: (depth) => `\u6D3E\u53D1\u6DF1\u5EA6\uFF1A${depth}`,
  deepLeaf: "\u53F6\u5B50(\u7981\u6D3E\u53D1)",
  deepValue: (depth) => `\u6DF1\u5EA6\uFF1A${depth}`,
  roundsTitle: (rounds) => `\u5355\u6B21\u4F1A\u8BDD\u8F6E\u6570\u4E0A\u9650\uFF1A${rounds} \u8F6E`,
  roundsValue: (rounds) => `\u4E0A\u9650 ${rounds} \u8F6E`,
  nameHintEditable: "\u65B0\u6587\u4EF6\u540D\u7B49\u4E8E\u5185\u90E8\u540D\u79F0\uFF1B\u4F7F\u7528\u5B89\u5168\u4E14\u552F\u4E00\u7684\u540D\u79F0\u3002",
  nameHintFixed: "\u5185\u90E8\u540D\u79F0\u56FA\u5B9A\u4E3A\u5F53\u524D\u6587\u4EF6\u6807\u8BC6\uFF0C\u4E0D\u80FD\u901A\u8FC7\u7F16\u8F91\u6216\u4FEE\u590D\u6539\u540D\u3002",
  diagnosticTitle: "\u539F\u6587\u4EF6\u8BCA\u65AD",
  sourceHint: (id) => `\u5305\u542B frontmatter \u548C\u7CFB\u7EDF\u63D0\u793A\u8BCD\u3002\u5C06 name \u7EA0\u6B63\u4E3A ${id}\uFF1B\u4FDD\u5B58\u65F6\u6309\u540C\u4E00\u89C4\u5219\u6821\u9A8C\u3002`,
  displayNameHint: "\u53EF\u7559\u7A7A\uFF0C\u4F7F\u7528\u5185\u90E8\u540D\u79F0\u4F5C\u4E3A\u663E\u793A\u6807\u7B7E\u3002\u53D8\u66F4\u5DF2\u6709\u663E\u793A\u540D\u65F6\u4F1A\u63D0\u793A\u5386\u53F2\u4EFB\u52A1\u5F71\u54CD\u3002",
  descriptionHint: "\u4E00\u884C\u804C\u8D23\u63CF\u8FF0\uFF0C\u7528\u4E8E\u5E2E\u52A9\u9009\u62E9\u5408\u9002\u7684\u5B50\u667A\u80FD\u4F53\u3002",
  customModelHint: "\u586B\u5199\u81EA\u5B9A\u4E49 provider/model \u8DEF\u7531\uFF08\u4F8B\u5982 openai/gpt-6.1-sol\uFF09\u6216\u7559\u7A7A\u7EE7\u627F\u9ED8\u8BA4\u3002",
  customModelPlaceholder: "\u4F8B\u5982\uFF1Aopenai/gpt-6.1-sol",
  selectFromList: "\u4ECE\u5217\u8868\u9009\u62E9",
  catalogModelHint: "\u4ECE\u5F53\u524D\u90E8\u7F72\u5DF2\u542F\u7528\u7684\u6A21\u578B\u4E2D\u9009\u62E9\uFF1B\u7559\u7A7A\u7EE7\u627F\u9ED8\u8BA4\u8BBE\u7F6E\u3002",
  notInCatalogGroup: "\u5F53\u524D\u8BBE\u7F6E / \u672A\u5728\u76EE\u5F55\u4E2D",
  customInputOption: "\u81EA\u5B9A\u4E49\u8F93\u5165\u2026",
  customInputButton: "\u81EA\u5B9A\u4E49\u8F93\u5165",
  loadingCatalog: "\u6B63\u5728\u52A0\u8F7D\u6A21\u578B\u76EE\u5F55\u2026",
  catalogError: (error) => `\u6A21\u578B\u76EE\u5F55\u52A0\u8F7D\u5931\u8D25\uFF1A${error}`,
  catalogErrorHint: "\u5F53\u524D\u6A21\u578B\u503C\u4ECD\u4FDD\u7559\uFF0C\u53EF\u7EE7\u7EED\u4F7F\u7528\u81EA\u5B9A\u4E49\u8DEF\u7531\u3002",
  retryCatalog: "\u91CD\u8BD5\u6A21\u578B\u76EE\u5F55",
  catalogFailure: (name, message) => `\u6A21\u578B\u76EE\u5F55 ${name}\uFF1A${message}`,
  bodyHint: "\u4F5C\u4E3A\u7CFB\u7EDF\u63D0\u793A\u8BCD\u539F\u6837\u4F7F\u7528\uFF0C\u652F\u6301 Markdown\u3002",
  advancedTitle: "\u9AD8\u7EA7\u8BBE\u7F6E",
  deepHint: "\u7559\u7A7A\u6CBF\u7528\u7F3A\u7701\u6DF1\u5EA6 1\uFF1B0 \u7981\u6B62\u6B64\u89D2\u8272\u7EE7\u7EED\u6D3E\u53D1\u5B50\u4EE3\u7406\u3002",
  deepPlaceholder: "\u7EE7\u627F\uFF081\uFF09",
  backgroundHint: "\u7559\u7A7A\u6CBF\u7528\u7F3A\u7701\u524D\u53F0\uFF1Btrue \u4E3A\u540E\u53F0\u53EF\u6301\u7EED\u4F1A\u8BDD\u3002",
  backgroundInheritOption: "\u7EE7\u627F\uFF08\u524D\u53F0\uFF09",
  backgroundFalseOption: "false\uFF08\u524D\u53F0\uFF09",
  backgroundTrueOption: "true\uFF08\u540E\u53F0\uFF09",
  maxRoundsHint: "\u586B\u5199\u6B63\u6574\u6570\u3002\u542F\u7528\u89D2\u8272\u9884\u7B97\u4E14\u7B56\u7565\u672A\u6307\u5B9A\u8F6E\u6570\u65F6\uFF0C\u6BCF\u6B21\u6FC0\u6D3B\u4F7F\u7528\u6B64\u503C\u3002",
  maxRoundsPlaceholder: "\u7EE7\u627F\u5168\u5C40",
  saving: "\u6B63\u5728\u4FDD\u5B58\u2026",
  unsavedChanges: "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539",
  noChanges: "\u5C1A\u672A\u4FEE\u6539",
  cancel: "\u53D6\u6D88",
  savePreset: "\u4FDD\u5B58\u9884\u8BBE",
  deleteConfirmTitle: (id) => `\u5220\u9664 ${id}.md\uFF1F`,
  displayNameConfirmTitle: "\u786E\u8BA4\u663E\u793A\u540D\u53D8\u66F4",
  discardConfirmTitle: "\u653E\u5F03\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\uFF1F",
  closeLabel: "\u53D6\u6D88\u786E\u8BA4",
  confirmDelete: "\u786E\u8BA4\u5220\u9664",
  confirmSave: "\u786E\u8BA4\u5E76\u4FDD\u5B58",
  discardChanges: "\u653E\u5F03\u4FEE\u6539",
  deleteConfirmText: (id) => `\u5C06\u5220\u9664 ${id}.md\u3002\u6240\u6709\u6307\u5411\u6B64\u76EE\u5F55\u7684 profile \u90FD\u5C06\u5931\u53BB\u6B64\u9884\u8BBE\uFF1B\u5220\u9664\u540E\u65E0\u6CD5\u4ECE\u672C\u9875\u6062\u590D\u3002`,
  displayNameConfirmText: "\u663E\u793A\u540D\u65B0\u589E\u3001\u6E05\u9664\u6216\u53D8\u66F4\u4F1A\u6539\u53D8\u67E5\u627E\u5386\u53F2\u4EFB\u52A1\u65F6\u4F7F\u7528\u7684\u663E\u793A\u6807\u7B7E\u3002\u65E7\u4EFB\u52A1\u53EF\u80FD\u65E0\u6CD5\u518D\u6309 name \u7EED\u8DD1\u6216\u8FFD\u95EE\uFF0C\u5386\u53F2\u8BB0\u5F55\u4E0D\u4F1A\u8FC1\u79FB\u3002",
  discardRefreshText: "\u5237\u65B0\u5C06\u4E22\u5F03\u5F53\u524D\u8F93\u5165\u5E76\u91CD\u65B0\u8BFB\u53D6\u76EE\u5F55\u3002",
  discardRepairText: "\u5C06\u4E22\u5F03\u5F53\u524D\u8868\u5355\u8F93\u5165\uFF0C\u5E76\u6253\u5F00\u8BFB\u53D6\u65F6\u7684\u5B8C\u6574\u539F\u6587\u3002",
  discardListText: "\u8FD4\u56DE\u5217\u8868\u5C06\u4E22\u5F03\u5F53\u524D\u8F93\u5165\u3002",
  confirmTarget: (id) => `\u76EE\u6807\uFF1A${id}.md`,
  deletedNotice: (id) => `\u5DF2\u5220\u9664 ${id}.md`,
  savedNotice: (id) => `\u5DF2\u4FDD\u5B58 ${id}.md`,
  enabledNotice: (id) => `\u5DF2\u542F\u7528 ${id}.md`,
  disabledNotice: (id) => `\u5DF2\u505C\u7528 ${id}.md`
};
var ru = {
  titles: { create: "\u041D\u043E\u0432\u044B\u0439 \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442", copy: "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u0430", edit: "\u0420\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u0430", repair: "\u0420\u0435\u043C\u043E\u043D\u0442 \u0438\u0441\u0445\u043E\u0434\u043D\u0438\u043A\u0430" },
  labels: { name: "\u0412\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0435\u0435 \u0438\u043C\u044F", display_name: "\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u043C\u043E\u0435 \u0438\u043C\u044F", description: "\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u043E\u0431\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0435\u0439", model: "\u041C\u043E\u0434\u0435\u043B\u044C", thinking: "\u0423\u0440\u043E\u0432\u0435\u043D\u044C thinking", deep: "\u0413\u043B\u0443\u0431\u0438\u043D\u0430", background: "\u0424\u043E\u043D\u043E\u0432\u044B\u0439 \u0437\u0430\u043F\u0443\u0441\u043A", maxRounds: "\u041B\u0438\u043C\u0438\u0442 \u0440\u0430\u0443\u043D\u0434\u043E\u0432", body: "\u0421\u0438\u0441\u0442\u0435\u043C\u043D\u0430\u044F \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430", source: "\u041F\u043E\u043B\u043D\u044B\u0439 \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 Markdown" },
  backToList: "\u041A \u0441\u043F\u0438\u0441\u043A\u0443",
  agentsTitle: "\u0421\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u044B",
  copiedFrom: (id) => `\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u0438\u0437 ${id}.md \u2014 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F \u043A\u0430\u043A \u043D\u043E\u0432\u044B\u0439 \u0444\u0430\u0439\u043B.`,
  refreshing: "\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435\u2026",
  refresh: "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C",
  createAgent: "\u041D\u043E\u0432\u044B\u0439 \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442",
  directory: (path) => `\u041A\u0430\u0442\u0430\u043B\u043E\u0433: ${path}`,
  directoryHint: "\u041F\u0440\u043E\u0444\u0438\u043B\u0438, \u0443\u043A\u0430\u0437\u044B\u0432\u0430\u044E\u0449\u0438\u0435 \u043D\u0430 \u044D\u0442\u043E\u0442 \u043A\u0430\u0442\u0430\u043B\u043E\u0433, \u0440\u0430\u0437\u0434\u0435\u043B\u044F\u044E\u0442 \u043F\u0440\u0435\u0441\u0435\u0442\u044B. \u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F \u0431\u0443\u0434\u0443\u0442 \u043F\u0440\u0438\u043C\u0435\u043D\u044F\u0442\u044C\u0441\u044F \u043A \u043F\u043E\u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u043C \u0432\u044B\u0437\u043E\u0432\u0430\u043C; \u0443\u0436\u0435 \u0437\u0430\u043F\u0443\u0449\u0435\u043D\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442 \u0438\u0441\u0445\u043E\u0434\u043D\u0443\u044E \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0443.",
  errorActionIncomplete: "\u041E\u043F\u0435\u0440\u0430\u0446\u0438\u044F \u043D\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430",
  errorReadFailed: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0447\u0442\u0435\u043D\u0438\u044F",
  checkField: (label) => `\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C ${label}`,
  goToRepair: "\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u043A \u0440\u0435\u043C\u043E\u043D\u0442\u0443 \u0438\u0441\u0445\u043E\u0434\u043D\u0438\u043A\u0430",
  loadingPresets: "\u0427\u0442\u0435\u043D\u0438\u0435 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430 \u043F\u0440\u0435\u0441\u0435\u0442\u043E\u0432\u2026",
  refreshFailed: (hasList) => `\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0430\u043A\u0442\u0443\u0430\u043B\u044C\u043D\u044B\u0439 \u043A\u0430\u0442\u0430\u043B\u043E\u0433; \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043E\u0448\u0438\u0431\u043A\u0443 \u0432\u044B\u0448\u0435 \u0438 \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0435${hasList ? "; \u043D\u0438\u0436\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D \u0441\u043F\u0438\u0441\u043E\u043A \u043F\u0440\u043E\u0448\u043B\u043E\u0433\u043E \u0447\u0442\u0435\u043D\u0438\u044F." : "."}`,
  emptyTitle: "\u0412 \u044D\u0442\u043E\u043C \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u043E\u0432",
  emptyHint: "\u0421\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u0430 \u0438 \u0443\u043A\u0430\u0436\u0438\u0442\u0435 \u0435\u0433\u043E \u043E\u0431\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 \u0438 \u0441\u0438\u0441\u0442\u0435\u043C\u043D\u0443\u044E \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0443.",
  inheritDefault: "\u041D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E",
  inheritDefaultRoute: (route) => `\u041D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C (${route})`,
  inheritDefaultWithNote: (note) => `\u041D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E${note}`,
  thinkingHint: "\u041E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043F\u0443\u0441\u0442\u044B\u043C, \u0447\u0442\u043E\u0431\u044B \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 thinking \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u044B\u0432\u0430\u043D\u0438\u044F.",
  thinkingHintEfforts: (efforts) => `\u041E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043F\u0443\u0441\u0442\u044B\u043C, \u0447\u0442\u043E\u0431\u044B \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 thinking \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u044B\u0432\u0430\u043D\u0438\u044F. \u0414\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u0434\u043B\u044F \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u043C\u043E\u0434\u0435\u043B\u0438: ${efforts}.`,
  thinkingInheritDeployment: "\u041D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 thinking \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u044B\u0432\u0430\u043D\u0438\u044F",
  thinkingUnlisted: (id) => `${id} (\u043D\u0435\u0442 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435)`,
  thinkingUnsupportedOption: "\u041D\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442 \u0443\u0440\u043E\u0432\u043D\u0438 thinking (\u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u0435/\u0432\u044B\u043A\u043B.)",
  thinkingUnsupportedValue: (id) => `${id} (\u043C\u043E\u0434\u0435\u043B\u044C \u043D\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442)`,
  thinkingUnsupportedHint: (model) => `\u041C\u043E\u0434\u0435\u043B\u044C (${model}) \u043D\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0443 \u0443\u0440\u043E\u0432\u043D\u0435\u0439 thinking.`,
  thinkingLoading: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0445 \u0443\u0440\u043E\u0432\u043D\u0435\u0439 thinking\u2026",
  thinkingFallbackHint: "\u041C\u043E\u0434\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430 \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u043C\u043E\u0434\u0435\u043B\u0435\u0439; \u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u044E\u0442\u0441\u044F \u0441\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435 \u0443\u0440\u043E\u0432\u043D\u0438 thinking.",
  statusBadgeError: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0444\u0430\u0439\u043B\u0430",
  statusBadgeReady: "\u0413\u043E\u0442\u043E\u0432",
  statusBadgeRaw: "\u0420\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u0438\u0441\u0445\u043E\u0434\u043D\u0438\u043A\u0430",
  statusBadgeDisabled: "\u041E\u0442\u043A\u043B\u044E\u0447\u0451\u043D",
  editAria: (id, isError) => `${isError ? "\u0420\u0435\u043C\u043E\u043D\u0442" : "\u0420\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C"} ${id}`,
  copyAria: (id) => `\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C ${id}`,
  deleteAria: (id) => `\u0423\u0434\u0430\u043B\u0438\u0442\u044C ${id}.md`,
  toggleAria: (id, currentlyEnabled) => `${currentlyEnabled ? "\u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C" : "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C"} ${id}`,
  copyAction: "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  editAction: "\u0420\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
  deleteAction: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
  enableHint: "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u044D\u0442\u043E\u0433\u043E \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u0430 \u0432 \u0441\u043F\u0438\u0441\u043E\u043A \u0437\u0430\u043F\u0443\u0441\u043A\u0430",
  disableHint: "\u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u044D\u0442\u043E\u0433\u043E \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u0430 (\u0441\u043A\u0440\u044B\u0432\u0430\u0435\u0442 \u0438\u0437 \u0441\u043F\u0438\u0441\u043A\u0430 \u0437\u0430\u043F\u0443\u0441\u043A\u0430 \u0431\u0435\u0437 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0444\u0430\u0439\u043B\u0430)",
  parseError: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0440\u0430\u0437\u0431\u043E\u0440\u0430 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u0438",
  descriptionEmpty: "\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u043E",
  unstructuredNotice: "\u0427\u0442\u043E\u0431\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0443, \u044D\u0442\u043E\u0442 \u0444\u0430\u0439\u043B \u043D\u0443\u0436\u043D\u043E \u0440\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043A\u0430\u043A \u0438\u0441\u0445\u043E\u0434\u043D\u0438\u043A.",
  modelRouteTitle: (value) => `\u041C\u0430\u0440\u0448\u0440\u0443\u0442 \u043C\u043E\u0434\u0435\u043B\u0438: ${value}`,
  modelChipLabel: "\u041C\u043E\u0434\u0435\u043B\u044C: ",
  thinkingChipTitle: (value) => `\u0423\u0440\u043E\u0432\u0435\u043D\u044C thinking: ${value}`,
  thinkingChipLabel: "Thinking: ",
  backgroundContinuousTitle: "\u041D\u0435\u043F\u0440\u0435\u0440\u044B\u0432\u043D\u0430\u044F \u0444\u043E\u043D\u043E\u0432\u0430\u044F \u0441\u0435\u0441\u0441\u0438\u044F",
  backgroundOnceTitle: "\u0420\u0430\u0437\u043E\u0432\u044B\u0439 \u0437\u0430\u043F\u0443\u0441\u043A \u043D\u0430 \u043F\u0435\u0440\u0435\u0434\u043D\u0435\u043C \u043F\u043B\u0430\u043D\u0435",
  backgroundContinuous: "\u0424\u043E\u043D, \u043D\u0435\u043F\u0440\u0435\u0440\u044B\u0432\u043D\u044B\u0439",
  backgroundForeground: "\u041F\u0435\u0440\u0435\u0434\u043D\u0438\u0439 \u043F\u043B\u0430\u043D",
  deepLeafTitle: "\u041B\u0438\u0441\u0442\u043E\u0432\u043E\u0439 \u0443\u0437\u0435\u043B: \u0437\u0430\u043F\u0443\u0441\u043A \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u043E\u0432 \u0437\u0430\u043F\u0440\u0435\u0449\u0451\u043D",
  deepDispatchTitle: (depth) => `\u0413\u043B\u0443\u0431\u0438\u043D\u0430 \u0437\u0430\u043F\u0443\u0441\u043A\u0430: ${depth}`,
  deepLeaf: "\u041B\u0438\u0441\u0442 (\u0431\u0435\u0437 \u0437\u0430\u043F\u0443\u0441\u043A\u0430)",
  deepValue: (depth) => `\u0413\u043B\u0443\u0431\u0438\u043D\u0430: ${depth}`,
  roundsTitle: (rounds) => `\u041B\u0438\u043C\u0438\u0442 \u0440\u0430\u0443\u043D\u0434\u043E\u0432 \u043E\u0434\u043D\u043E\u0439 \u0441\u0435\u0441\u0441\u0438\u0438: ${rounds}`,
  roundsValue: (rounds) => `\u041B\u0438\u043C\u0438\u0442: ${rounds}`,
  nameHintEditable: "\u041D\u043E\u0432\u043E\u0435 \u0438\u043C\u044F \u0444\u0430\u0439\u043B\u0430 \u0440\u0430\u0432\u043D\u043E \u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0435\u043C\u0443 \u0438\u043C\u0435\u043D\u0438; \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0435 \u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u043E\u0435 \u0438\u043C\u044F.",
  nameHintFixed: "\u0412\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0435\u0435 \u0438\u043C\u044F \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043E \u0437\u0430 \u0438\u0434\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0442\u043E\u0440\u043E\u043C \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0444\u0430\u0439\u043B\u0430; \u043F\u0435\u0440\u0435\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u0442\u044C \u0435\u0433\u043E \u0440\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435\u043C \u0438\u043B\u0438 \u0440\u0435\u043C\u043E\u043D\u0442\u043E\u043C \u043D\u0435\u043B\u044C\u0437\u044F.",
  diagnosticTitle: "\u0414\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430 \u0438\u0441\u0445\u043E\u0434\u043D\u043E\u0433\u043E \u0444\u0430\u0439\u043B\u0430",
  sourceHint: (id) => `\u0421\u043E\u0434\u0435\u0440\u0436\u0438\u0442 frontmatter \u0438 \u0441\u0438\u0441\u0442\u0435\u043C\u043D\u0443\u044E \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0443. name \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u043D\u0430 ${id}; \u043F\u0440\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0438 \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 \u043F\u043E \u0442\u0435\u043C \u0436\u0435 \u043F\u0440\u0430\u0432\u0438\u043B\u0430\u043C.`,
  displayNameHint: "\u041C\u043E\u0436\u043D\u043E \u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C \u2014 \u0432 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u0435 \u043C\u0435\u0442\u043A\u0438 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0435\u0435 \u0438\u043C\u044F. \u041F\u0440\u0438 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0438 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0435\u0433\u043E \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u043C\u043E\u0433\u043E \u0438\u043C\u0435\u043D\u0438 \u043F\u043E\u044F\u0432\u0438\u0442\u0441\u044F \u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435 \u043E \u0432\u043B\u0438\u044F\u043D\u0438\u0438 \u043D\u0430 \u0438\u0441\u0442\u043E\u0440\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438.",
  descriptionHint: "\u041E\u0434\u043D\u043E\u0441\u0442\u0440\u043E\u0447\u043D\u043E\u0435 \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u043E\u0431\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0435\u0439, \u043F\u043E\u043C\u043E\u0433\u0430\u044E\u0449\u0435\u0435 \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0435\u0433\u043E \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u0430.",
  customModelHint: "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439 \u043C\u0430\u0440\u0448\u0440\u0443\u0442 provider/model (\u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, openai/gpt-6.1-sol) \u0438\u043B\u0438 \u043E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043F\u0443\u0441\u0442\u044B\u043C, \u0447\u0442\u043E\u0431\u044B \u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E.",
  customModelPlaceholder: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440: openai/gpt-6.1-sol",
  selectFromList: "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u0441\u043F\u0438\u0441\u043A\u0430",
  catalogModelHint: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043C\u043E\u0434\u0435\u043B\u044C, \u0432\u043A\u043B\u044E\u0447\u0451\u043D\u043D\u0443\u044E \u0432 \u0442\u0435\u043A\u0443\u0449\u0435\u043C \u0440\u0430\u0437\u0432\u0451\u0440\u0442\u044B\u0432\u0430\u043D\u0438\u0438; \u043E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043F\u0443\u0441\u0442\u044B\u043C, \u0447\u0442\u043E\u0431\u044B \u0443\u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435 \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E.",
  notInCatalogGroup: "\u0422\u0435\u043A\u0443\u0449\u0430\u044F \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430 / \u043D\u0435\u0442 \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435",
  customInputOption: "\u0421\u0432\u043E\u0439 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u2026",
  customInputButton: "\u0421\u0432\u043E\u0439 \u0432\u0430\u0440\u0438\u0430\u043D\u0442",
  loadingCatalog: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430 \u043C\u043E\u0434\u0435\u043B\u0435\u0439\u2026",
  catalogError: (error) => `\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043A\u0430\u0442\u0430\u043B\u043E\u0433 \u043C\u043E\u0434\u0435\u043B\u0435\u0439: ${error}`,
  catalogErrorHint: "\u0422\u0435\u043A\u0443\u0449\u0435\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435 \u043C\u043E\u0434\u0435\u043B\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E; \u043C\u043E\u0436\u043D\u043E \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0430\u0442\u044C \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439 \u043C\u0430\u0440\u0448\u0440\u0443\u0442.",
  retryCatalog: "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0443 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430",
  catalogFailure: (name, message) => `\u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u043C\u043E\u0434\u0435\u043B\u0435\u0439 ${name}: ${message}`,
  bodyHint: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0434\u043E\u0441\u043B\u043E\u0432\u043D\u043E \u043A\u0430\u043A \u0441\u0438\u0441\u0442\u0435\u043C\u043D\u0430\u044F \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430; \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044F Markdown.",
  advancedTitle: "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
  deepHint: "\u041E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043F\u0443\u0441\u0442\u044B\u043C, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C \u0433\u043B\u0443\u0431\u0438\u043D\u0443 \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E 1; 0 \u0437\u0430\u043F\u0440\u0435\u0449\u0430\u0435\u0442 \u044D\u0442\u043E\u043C\u0443 \u0430\u0433\u0435\u043D\u0442\u0443 \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0442\u044C \u0441\u0443\u0431-\u0430\u0433\u0435\u043D\u0442\u043E\u0432.",
  deepPlaceholder: "\u041D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C (1)",
  backgroundHint: "\u041E\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043F\u0443\u0441\u0442\u044B\u043C, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0435\u0440\u0435\u0434\u043D\u0438\u0439 \u043F\u043B\u0430\u043D \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E; true = \u043D\u0435\u043F\u0440\u0435\u0440\u044B\u0432\u043D\u0430\u044F \u0444\u043E\u043D\u043E\u0432\u0430\u044F \u0441\u0435\u0441\u0441\u0438\u044F.",
  backgroundInheritOption: "\u041D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C (\u043F\u0435\u0440\u0435\u0434\u043D\u0438\u0439 \u043F\u043B\u0430\u043D)",
  backgroundFalseOption: "false (\u043F\u0435\u0440\u0435\u0434\u043D\u0438\u0439 \u043F\u043B\u0430\u043D)",
  backgroundTrueOption: "true (\u0444\u043E\u043D)",
  maxRoundsHint: "\u041F\u043E\u043B\u043E\u0436\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 \u0446\u0435\u043B\u043E\u0435. \u0414\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0439 \u0430\u043A\u0442\u0438\u0432\u0430\u0446\u0438\u0438 \u0441 \u0432\u043A\u043B\u044E\u0447\u0451\u043D\u043D\u044B\u043C \u0431\u044E\u0434\u0436\u0435\u0442\u043E\u043C, \u0435\u0441\u043B\u0438 \u0432 \u043F\u0440\u0430\u0432\u0438\u043B\u0430\u0445 \u043D\u0435 \u0437\u0430\u0434\u0430\u043D \u043B\u0438\u043C\u0438\u0442 \u0440\u0430\u0443\u043D\u0434\u043E\u0432.",
  maxRoundsPlaceholder: "\u0423\u043D\u0430\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u0433\u043B\u043E\u0431\u0430\u043B\u044C\u043D\u044B\u0439",
  saving: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435\u2026",
  unsavedChanges: "\u0415\u0441\u0442\u044C \u043D\u0435\u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F",
  noChanges: "\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0439 \u043D\u0435\u0442",
  cancel: "\u041E\u0442\u043C\u0435\u043D\u0430",
  savePreset: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043F\u0440\u0435\u0441\u0435\u0442",
  deleteConfirmTitle: (id) => `\u0423\u0434\u0430\u043B\u0438\u0442\u044C ${id}.md?`,
  displayNameConfirmTitle: "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435 \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u043C\u043E\u0433\u043E \u0438\u043C\u0435\u043D\u0438",
  discardConfirmTitle: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u043D\u0435\u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0435 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F?",
  closeLabel: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435",
  confirmDelete: "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u0435",
  confirmSave: "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C \u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C",
  discardChanges: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F",
  deleteConfirmText: (id) => `\u0411\u0443\u0434\u0435\u0442 \u0443\u0434\u0430\u043B\u0451\u043D ${id}.md. \u0412\u0441\u0435 \u043F\u0440\u043E\u0444\u0438\u043B\u0438, \u0443\u043A\u0430\u0437\u044B\u0432\u0430\u044E\u0449\u0438\u0435 \u043D\u0430 \u044D\u0442\u043E\u0442 \u043A\u0430\u0442\u0430\u043B\u043E\u0433, \u043F\u043E\u0442\u0435\u0440\u044F\u044E\u0442 \u044D\u0442\u043E\u0442 \u043F\u0440\u0435\u0441\u0435\u0442; \u043F\u043E\u0441\u043B\u0435 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0441\u043E \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B \u043D\u0435\u043B\u044C\u0437\u044F.`,
  displayNameConfirmText: "\u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0438\u0435, \u043E\u0447\u0438\u0441\u0442\u043A\u0430 \u0438\u043B\u0438 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435 \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u043C\u043E\u0433\u043E \u0438\u043C\u0435\u043D\u0438 \u0432\u043B\u0438\u044F\u0435\u0442 \u043D\u0430 \u043C\u0435\u0442\u043A\u0443, \u043F\u043E \u043A\u043E\u0442\u043E\u0440\u043E\u0439 \u043D\u0430\u0445\u043E\u0434\u044F\u0442\u0441\u044F \u0438\u0441\u0442\u043E\u0440\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0437\u0430\u0434\u0430\u0447\u0438. \u0421\u0442\u0430\u0440\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u043C\u043E\u0433\u0443\u0442 \u043F\u0435\u0440\u0435\u0441\u0442\u0430\u0442\u044C \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0430\u0442\u044C\u0441\u044F \u0438\u043B\u0438 \u0443\u0442\u043E\u0447\u043D\u044F\u0442\u044C\u0441\u044F \u043F\u043E name; \u0438\u0441\u0442\u043E\u0440\u0438\u044F \u043D\u0435 \u043C\u0438\u0433\u0440\u0438\u0440\u0443\u0435\u0442.",
  discardRefreshText: "\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u043E\u0442\u0431\u0440\u043E\u0441\u0438\u0442 \u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u0432\u0432\u043E\u0434 \u0438 \u043F\u0435\u0440\u0435\u0447\u0438\u0442\u0430\u0435\u0442 \u043A\u0430\u0442\u0430\u043B\u043E\u0433.",
  discardRepairText: "\u0422\u0435\u043A\u0443\u0449\u0438\u0439 \u0432\u0432\u043E\u0434 \u0444\u043E\u0440\u043C\u044B \u0431\u0443\u0434\u0435\u0442 \u043E\u0442\u0431\u0440\u043E\u0448\u0435\u043D, \u043E\u0442\u043A\u0440\u043E\u0435\u0442\u0441\u044F \u043F\u043E\u043B\u043D\u044B\u0439 \u0438\u0441\u0445\u043E\u0434\u043D\u0438\u043A, \u0441\u0447\u0438\u0442\u0430\u043D\u043D\u044B\u0439 \u043F\u0440\u0438 \u0447\u0442\u0435\u043D\u0438\u0438.",
  discardListText: "\u0412\u043E\u0437\u0432\u0440\u0430\u0442 \u043A \u0441\u043F\u0438\u0441\u043A\u0443 \u043E\u0442\u0431\u0440\u043E\u0441\u0438\u0442 \u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u0432\u0432\u043E\u0434.",
  confirmTarget: (id) => `\u0426\u0435\u043B\u044C: ${id}.md`,
  deletedNotice: (id) => `\u0423\u0434\u0430\u043B\u0451\u043D ${id}.md`,
  savedNotice: (id) => `\u0421\u043E\u0445\u0440\u0430\u043D\u0451\u043D ${id}.md`,
  enabledNotice: (id) => `\u0412\u043A\u043B\u044E\u0447\u0451\u043D ${id}.md`,
  disabledNotice: (id) => `\u041E\u0442\u043A\u043B\u044E\u0447\u0451\u043D ${id}.md`
};
var en = {
  titles: { create: "New Sub-agent", copy: "Copy Sub-agent", edit: "Edit Sub-agent", repair: "Repair Source" },
  labels: { name: "Internal Name", display_name: "Display Name", description: "Responsibilities", model: "Model", thinking: "Thinking", deep: "Depth", background: "Background", maxRounds: "Max Rounds", body: "System Prompt", source: "Full Source Markdown" },
  backToList: "Back to list",
  agentsTitle: "Sub-agents",
  copiedFrom: (id) => `Copied from ${id}.md; saved as a new file.`,
  refreshing: "Refreshing\u2026",
  refresh: "Refresh",
  createAgent: "New Sub-agent",
  directory: (path) => `Directory: ${path}`,
  directoryHint: "Profiles pointing at this directory share presets. Changes apply to future calls; already-running tasks keep their original prompt.",
  errorActionIncomplete: "Operation not completed",
  errorReadFailed: "Read failed",
  checkField: (label) => `Check ${label}`,
  goToRepair: "Go to source repair",
  loadingPresets: "Reading preset directory\u2026",
  refreshFailed: (hasList) => `Failed to read the latest catalog. Check the error above and refresh${hasList ? "; the previous list is kept below." : "."}`,
  emptyTitle: "No sub-agents in this directory yet",
  emptyHint: "Create a sub-agent and fill in its responsibilities and system prompt.",
  inheritDefault: "Inherit default",
  inheritDefaultRoute: (route) => `Inherit default (${route})`,
  inheritDefaultWithNote: (note) => `Inherit default${note}`,
  thinkingHint: "Leave empty to inherit the deployment's thinking settings.",
  thinkingHintEfforts: (efforts) => `Leave empty to inherit the deployment's thinking settings. Available for the current model: ${efforts}.`,
  thinkingInheritDeployment: "Inherit the deployment's thinking settings",
  thinkingUnlisted: (id) => `${id} (not listed)`,
  thinkingUnsupportedOption: "No thinking levels supported (inherit/off)",
  thinkingUnsupportedValue: (id) => `${id} (unsupported by this model)`,
  thinkingUnsupportedHint: (model) => `The current model (${model}) does not support thinking settings.`,
  thinkingLoading: "Loading available thinking levels\u2026",
  thinkingFallbackHint: "Model not found in the catalog; standard thinking levels are offered.",
  statusBadgeError: "File error",
  statusBadgeReady: "Ready",
  statusBadgeRaw: "Raw source edit",
  statusBadgeDisabled: "Disabled",
  editAria: (id, isError) => `${isError ? "Repair" : "Edit"} ${id}`,
  copyAria: (id) => `Copy ${id}`,
  deleteAria: (id) => `Delete ${id}.md`,
  toggleAria: (id, currentlyEnabled) => `${currentlyEnabled ? "Disable" : "Enable"} ${id}`,
  copyAction: "Copy",
  editAction: "Edit",
  deleteAction: "Delete",
  enableHint: "Enable this sub-agent so it appears in the dispatch roster",
  disableHint: "Disable this sub-agent (hides from the dispatch roster without deleting the file)",
  parseError: "Configuration parse error",
  descriptionEmpty: "No responsibilities provided",
  unstructuredNotice: "This file must be edited as raw source to preserve its structure.",
  modelRouteTitle: (value) => `Model route: ${value}`,
  modelChipLabel: "Model: ",
  thinkingChipTitle: (value) => `Thinking: ${value}`,
  thinkingChipLabel: "Thinking: ",
  backgroundContinuousTitle: "Continuous background session",
  backgroundOnceTitle: "One-shot foreground run",
  backgroundContinuous: "Background, continuous",
  backgroundForeground: "Foreground",
  deepLeafTitle: "Leaf node: dispatching sub-agents is forbidden",
  deepDispatchTitle: (depth) => `Dispatch depth: ${depth}`,
  deepLeaf: "Leaf (no dispatch)",
  deepValue: (depth) => `Depth: ${depth}`,
  roundsTitle: (rounds) => `Max rounds per session: ${rounds}`,
  roundsValue: (rounds) => `Limit: ${rounds}`,
  nameHintEditable: "The new file name equals the internal name; use a safe, unique name.",
  nameHintFixed: "The internal name is fixed to the current file identifier and cannot be renamed by editing or repair.",
  diagnosticTitle: "Original file diagnostics",
  sourceHint: (id) => `Contains frontmatter and the system prompt. name is corrected to ${id}; saving validates by the same rule.`,
  displayNameHint: "Can be left empty to use the internal name as the display label. Changing an existing display name warns about the impact on historical tasks.",
  descriptionHint: "A one-line description of responsibilities used to help pick a suitable sub-agent.",
  customModelHint: "Enter a custom provider/model route (for example openai/gpt-6.1-sol) or leave empty to inherit the default.",
  customModelPlaceholder: "For example: openai/gpt-6.1-sol",
  selectFromList: "Select from list",
  catalogModelHint: "Choose from models enabled in the current deployment; leave empty to inherit the default.",
  notInCatalogGroup: "Current setting / not in catalog",
  customInputOption: "Custom input\u2026",
  customInputButton: "Custom input",
  loadingCatalog: "Loading model catalog\u2026",
  catalogError: (error) => `Failed to load the model catalog: ${error}`,
  catalogErrorHint: "The current model value is kept; a custom route can still be used.",
  retryCatalog: "Retry catalog load",
  catalogFailure: (name, message) => `Model catalog ${name}: ${message}`,
  bodyHint: "Used verbatim as the system prompt; Markdown is supported.",
  advancedTitle: "Advanced settings",
  deepHint: "Leave empty to keep the default depth 1; 0 forbids this agent from dispatching sub-agents.",
  deepPlaceholder: "Inherit (1)",
  backgroundHint: "Leave empty to keep the default foreground; true means a continuous background session.",
  backgroundInheritOption: "Inherit (foreground)",
  backgroundFalseOption: "false (foreground)",
  backgroundTrueOption: "true (background)",
  maxRoundsHint: "Positive integer. Used for each activation if the role budget is enabled without a round override.",
  maxRoundsPlaceholder: "Inherit global",
  saving: "Saving\u2026",
  unsavedChanges: "Unsaved changes",
  noChanges: "No changes",
  cancel: "Cancel",
  savePreset: "Save preset",
  deleteConfirmTitle: (id) => `Delete ${id}.md?`,
  displayNameConfirmTitle: "Confirm display name change",
  discardConfirmTitle: "Discard unsaved changes?",
  closeLabel: "Cancel confirmation",
  confirmDelete: "Confirm delete",
  confirmSave: "Confirm and save",
  discardChanges: "Discard changes",
  deleteConfirmText: (id) => `${id}.md will be deleted. Every profile pointing at this directory loses this preset; it cannot be restored from this page after deletion.`,
  displayNameConfirmText: "Adding, clearing or changing the display name changes the label used to find historical tasks. Old tasks may no longer be continued or followed up by name; history is not migrated.",
  discardRefreshText: "Refreshing discards the current input and re-reads the directory.",
  discardRepairText: "The current form input will be discarded and the full source read at load time will open.",
  discardListText: "Returning to the list discards the current input.",
  confirmTarget: (id) => `Target: ${id}.md`,
  deletedNotice: (id) => `Deleted ${id}.md`,
  savedNotice: (id) => `Saved ${id}.md`,
  enabledNotice: (id) => `Enabled ${id}.md`,
  disabledNotice: (id) => `Disabled ${id}.md`
};
var tables = { zh, en, ru };
function stringsFor(lang) {
  return lang && LANGUAGES.includes(lang) ? tables[lang] : tables.zh;
}

// src/client/collaboration-state.ts
function roleDraft(policy = {}) {
  return {
    restrictTools: policy.allowTools !== void 0,
    allowTools: policy.allowTools?.join("\n") ?? "",
    denyTools: policy.denyTools?.join("\n") ?? "",
    budgetEnabled: policy.budgetEnabled === true,
    maxRounds: policy.maxRounds?.toString() ?? "",
    timeoutMs: policy.timeoutMs?.toString() ?? ""
  };
}
function policyDraft({ version, policy }) {
  const roles = Object.fromEntries(Object.entries(policy.roles).map(([id, value]) => [id, roleDraft(value)]));
  return { version, ...policy, roles };
}
function policyRequest(draft) {
  const { version, depthPolicy, delegationMode } = draft;
  const roles = /* @__PURE__ */ Object.create(null);
  const tools = (text) => text.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  for (const [id, row] of Object.entries(draft.roles)) {
    const role = {};
    if (row.restrictTools) role.allowTools = tools(row.allowTools);
    const denied = tools(row.denyTools);
    if (denied.length) role.denyTools = denied;
    if (row.budgetEnabled) role.budgetEnabled = true;
    if (row.maxRounds) role.maxRounds = Number(row.maxRounds);
    if (row.timeoutMs) role.timeoutMs = Number(row.timeoutMs);
    if (Object.keys(role).length) roles[id] = role;
  }
  return { version, policy: { depthPolicy, delegationMode, roles } };
}
function summarizeRuns(runs) {
  const summaries = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Map();
  for (const run of runs) {
    const row = summaries.get(run.role) ?? {
      count: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
      interrupted: 0,
      resumed: 0,
      durationMs: { total: 0, count: 0 },
      tokens: { total: 0, count: 0 },
      costUsd: { total: 0, count: 0 }
    };
    row.count++;
    if (run.resumed) row.resumed++;
    if (run.status === "completed" || run.status === "failed" || run.status === "cancelled" || run.status === "interrupted") row[run.status]++;
    for (const key of ["durationMs", "tokens", "costUsd"]) {
      const value = run[key];
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0) continue;
      row[key].count++;
      if (key !== "tokens" || !run.tokenEvents) {
        row[key].total += value;
        continue;
      }
      const offsets = seen.get(run.agentId) ?? /* @__PURE__ */ new Set();
      for (const [offset, tokens] of run.tokenEvents) {
        if (offsets.has(offset)) continue;
        offsets.add(offset);
        row.tokens.total += tokens;
      }
      seen.set(run.agentId, offsets);
    }
    summaries.set(run.role, row);
  }
  return summaries;
}

// src/client/presets-state.ts
function saveRequest(draft) {
  const { original, mode } = draft;
  const updating = mode === "edit" || mode === "repair";
  const request = { id: updating ? original.id : draft.fields.name ?? "", version: updating ? original.version : null };
  if (mode === "repair") return { ...request, source: draft.source };
  const patch = {};
  for (const key of PRESET_KEYS) {
    if (updating && key === "name") continue;
    const value = draft.fields[key] ?? "";
    const before = updating ? original.fields[key] ?? "" : "";
    if (value !== before) patch[key] = value === "" ? null : value;
  }
  if (Object.keys(patch).length) request.patch = patch;
  if (updating ? draft.body !== original.body : draft.body !== "") request.body = draft.body;
  return request;
}
function isDirty(draft) {
  if (!draft) return false;
  if (draft.mode === "repair") return draft.source !== draft.original.source;
  const request = saveRequest(draft);
  return Boolean(request.patch || (draft.mode === "edit" ? request.body !== void 0 : draft.body !== ""));
}
var caught = (error) => ({ error: error instanceof Error ? error.message : String(error), code: "transport" });
var PresetsController = class {
  snapshot = { status: "idle", busy: false, catalogStatus: "idle" };
  listeners = /* @__PURE__ */ new Set();
  disposed = false;
  generation = 0;
  loading;
  catalogLoading;
  toggling = Promise.resolve();
  client;
  constructor(client) {
    this.client = client;
  }
  getSnapshot = () => this.snapshot;
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  dispose() {
    this.disposed = true;
    this.generation++;
    this.listeners.clear();
  }
  publish(patch) {
    if (this.disposed) return;
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) listener();
  }
  /** Opening refreshes the roster without replacing an in-progress draft or its revision. */
  open() {
    void this.load();
    void this.loadModels();
    if (this.snapshot.section === "runs") void this.showRuns();
  }
  async selectSection(section) {
    if (this.snapshot.busy || this.snapshot.draft || this.snapshot.confirmation) return;
    this.clearRuns();
    this.publish({ section });
    if (section === "runs") await this.showRuns();
    if (section === "policy" && !this.snapshot.policyDirty) await this.editPolicy();
  }
  clearRuns() {
    this.generation++;
    this.publish({ dashboard: void 0, workspaceId: void 0, workspaces: void 0, runsLoading: false, runsFailure: void 0 });
  }
  async showRuns(workspaceId) {
    const generation = ++this.generation;
    this.publish({ workspaceId, dashboard: void 0, runsFailure: void 0, runsLoading: true });
    try {
      if (workspaceId) {
        const reply = await this.client.call("dashboard", { workspaceId });
        if (generation === this.generation) this.publish(reply.ok ? { dashboard: reply.value } : { runsFailure: reply });
      } else {
        const reply = await this.client.call("workspaces", null);
        if (generation === this.generation) this.publish(reply.ok ? { workspaces: reply.value } : { runsFailure: reply, workspaces: void 0 });
      }
    } catch (error) {
      if (generation === this.generation) this.publish({ runsFailure: caught(error) });
    } finally {
      if (generation === this.generation) this.publish({ runsLoading: false });
    }
  }
  changePolicy(policy) {
    if (!this.snapshot.busy) this.publish({ policy, policyDirty: true, policyFailure: void 0, policySaved: false });
  }
  async editPolicy(save = false) {
    const { policy, busy } = this.snapshot;
    if (busy || save && !policy) return;
    this.publish({ busy: true, policyFailure: void 0, policySaved: false });
    try {
      const reply = save ? await this.client.call("save-policy", policyRequest(policy)) : await this.client.call("policy", null);
      if (reply.ok) this.publish({ policy: policyDraft(reply.value), policyDirty: false, policySaved: save });
      else this.publish({ policyFailure: reply });
    } catch (error) {
      this.publish({ policyFailure: caught(error) });
    } finally {
      this.publish({ busy: false });
    }
  }
  load() {
    if (this.loading) return this.loading;
    this.publish({ status: "loading" });
    this.loading = this.fetchList().finally(() => {
      this.loading = void 0;
    });
    return this.loading;
  }
  async fetchList() {
    try {
      await this.toggling;
      const reply = await this.client.call("list", null);
      if (reply.ok) this.publish({ status: "ready", list: reply.value, listError: void 0, language: reply.value.language });
      else this.publish({ status: "error", listError: reply });
    } catch (error) {
      this.publish({ status: "error", listError: caught(error) });
    }
  }
  loadModels() {
    if (this.catalogLoading) return this.catalogLoading;
    this.publish({ catalogStatus: "loading", catalogError: void 0 });
    this.catalogLoading = this.client.models().then(
      (catalog) => this.publish({ catalogStatus: "ready", catalog, catalogError: void 0 }),
      (error) => this.publish({ catalogStatus: "error", catalogError: caught(error).error })
    ).finally(() => {
      this.catalogLoading = void 0;
    });
    return this.catalogLoading;
  }
  start(mode, original) {
    if (this.snapshot.busy || this.snapshot.draft) return;
    if (original && (!original.structured || original.error) && mode !== "repair") mode = "repair";
    const fields = mode === "create" ? {} : { ...original.fields };
    if (mode === "copy") delete fields.name;
    if (mode === "edit" || mode === "repair") fields.name = original.id;
    this.publish({ draft: { mode, original, fields, body: original?.body ?? "", source: original?.source ?? "", advanced: false }, failure: void 0, notice: void 0 });
  }
  field(key, value) {
    const draft = this.snapshot.draft;
    if (!draft || this.snapshot.busy || this.snapshot.confirmation || (draft.mode === "edit" || draft.mode === "repair") && key === "name") return;
    this.publish({ draft: { ...draft, fields: { ...draft.fields, [key]: value } }, failure: void 0 });
  }
  text(key, value) {
    if (!this.snapshot.draft || this.snapshot.busy || this.snapshot.confirmation) return;
    this.publish({ draft: { ...this.snapshot.draft, [key]: value }, failure: void 0 });
  }
  advanced(open) {
    if (this.snapshot.draft) this.publish({ draft: { ...this.snapshot.draft, advanced: open } });
  }
  discard(action) {
    if (this.snapshot.busy || this.snapshot.confirmation) return;
    if (isDirty(this.snapshot.draft)) this.publish({ confirmation: { kind: "discard", action } });
    else this.finishDiscard(action);
  }
  finishDiscard(action) {
    if (action === "repair") {
      const original = this.snapshot.draft?.original;
      this.publish({ draft: void 0, confirmation: void 0, failure: void 0 });
      if (original) this.start("repair", original);
      return;
    }
    this.publish({ draft: void 0, confirmation: void 0, failure: void 0, notice: void 0 });
    if (action === "refresh") this.open();
  }
  askDelete(entry) {
    if (!this.snapshot.busy && !this.snapshot.confirmation) this.publish({ confirmation: { kind: "delete", entry }, failure: void 0 });
  }
  cancelConfirmation() {
    if (!this.snapshot.busy) this.publish({ confirmation: void 0 });
  }
  async confirm() {
    const confirmation = this.snapshot.confirmation;
    if (!confirmation || this.snapshot.busy) return;
    if (confirmation.kind === "discard") this.finishDiscard(confirmation.action);
    else if (confirmation.kind === "display") await this.persist({ ...confirmation.request, confirmDisplayName: true });
    else {
      this.publish({ busy: true, confirmation: void 0, failure: void 0 });
      try {
        const reply = await this.client.call("remove", { id: confirmation.entry.id, version: confirmation.entry.version });
        if (!reply.ok) this.publish({ failure: reply });
        else {
          this.publish({ notice: stringsFor(this.snapshot.language).deletedNotice(confirmation.entry.id) });
          await this.loading;
          await this.load();
        }
      } catch (error) {
        this.publish({ failure: caught(error) });
      } finally {
        this.publish({ busy: false });
      }
    }
  }
  toggle(entry, enabled) {
    if (this.snapshot.busy || this.snapshot.confirmation || this.snapshot.draft) return Promise.resolve();
    if ((this.snapshot.togglingIds ?? []).includes(entry.id)) return Promise.resolve();
    this.publish({ togglingIds: [...this.snapshot.togglingIds ?? [], entry.id], failure: void 0, notice: void 0 });
    const operation = this.toggling.then(async () => {
      try {
        const reply = await this.client.call("toggle", { id: entry.id, enabled });
        if (!reply.ok) {
          this.publish({ failure: reply });
        } else {
          const t = stringsFor(this.snapshot.language);
          const list = this.snapshot.list ? { ...this.snapshot.list, disabledAgents: reply.value.disabledAgents } : void 0;
          this.publish({ list, notice: enabled ? t.enabledNotice(entry.id) : t.disabledNotice(entry.id) });
        }
      } catch (error) {
        this.publish({ failure: caught(error) });
      } finally {
        this.publish({ togglingIds: (this.snapshot.togglingIds ?? []).filter((id) => id !== entry.id) });
      }
    });
    this.toggling = operation.catch(() => {
    });
    return operation;
  }
  async save() {
    const draft = this.snapshot.draft;
    if (!draft || this.snapshot.busy || this.snapshot.confirmation) return;
    const request = saveRequest(draft);
    const previous = draft.original?.fields.display_name ?? "";
    if (draft.mode === "edit" && (draft.fields.display_name ?? "") !== previous) this.publish({ confirmation: { kind: "display", request } });
    else await this.persist(request);
  }
  async persist(request) {
    this.publish({ busy: true, confirmation: void 0, failure: void 0 });
    try {
      const reply = await this.client.call("save", request);
      if (!reply.ok) {
        if (reply.code === "confirmation_required") this.publish({ confirmation: { kind: "display", request } });
        else this.publish({ failure: reply });
      } else {
        this.publish({ draft: void 0, notice: stringsFor(this.snapshot.language).savedNotice(reply.value.id) });
        await this.loading;
        await this.load();
      }
    } catch (error) {
      this.publish({ failure: caught(error) });
    } finally {
      this.publish({ busy: false });
    }
  }
};

// src/client/Collaboration.tsx
var import_react = require("react");

// src/client/collaboration-strings.ts
var messages = {
  presets: ["\u89D2\u8272\u9884\u8BBE", "Presets", "\u0420\u043E\u043B\u0438"],
  policy: ["\u534F\u4F5C\u7B56\u7565", "Policies", "\u041F\u0440\u0430\u0432\u0438\u043B\u0430"],
  runs: ["\u8FD0\u884C\u8BB0\u5F55", "Runs", "\u0417\u0430\u043F\u0443\u0441\u043A\u0438"],
  scope: ["\u7B56\u7565\u5BF9\u4F7F\u7528\u540C\u4E00\u9884\u8BBE\u76EE\u5F55\u7684\u6240\u6709\u5DE5\u4F5C\u533A\u751F\u6548\u3002", "Policies apply to all workspaces sharing this preset directory.", "\u041F\u0440\u0430\u0432\u0438\u043B\u0430 \u0434\u0435\u0439\u0441\u0442\u0432\u0443\u044E\u0442 \u0432\u043E \u0432\u0441\u0435\u0445 \u0440\u0430\u0431\u043E\u0447\u0438\u0445 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430\u0445 \u0441 \u044D\u0442\u0438\u043C \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u043E\u043C \u0440\u043E\u043B\u0435\u0439."],
  depth: ["\u6D3E\u53D1\u6DF1\u5EA6", "Dispatch depth", "\u0413\u043B\u0443\u0431\u0438\u043D\u0430 \u0437\u0430\u043F\u0443\u0441\u043A\u0430"],
  host: ["\u9075\u5FAA\u5BBF\u4E3B\uFF08\u9ED8\u8BA4\uFF09", "Host limit (default)", "\u041B\u0438\u043C\u0438\u0442 \u0445\u043E\u0441\u0442\u0430 (\u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E)"],
  relative: ["\u76F8\u5BF9\u6DF1\u5EA6\uFF08\u65E7\u7248\u517C\u5BB9\uFF09", "Relative depth (legacy)", "\u041E\u0442\u043D\u043E\u0441\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F \u0433\u043B\u0443\u0431\u0438\u043D\u0430 (\u043F\u0440\u0435\u0436\u043D\u0438\u0439 \u0440\u0435\u0436\u0438\u043C)"],
  root: ["\u4EC5\u4E3B\u4EE3\u7406\u53EF\u6D3E\u53D1", "Root agent only", "\u0422\u043E\u043B\u044C\u043A\u043E \u0433\u043B\u0430\u0432\u043D\u044B\u0439 \u0430\u0433\u0435\u043D\u0442"],
  depthHint: ["\u5347\u7EA7\u540E\u9ED8\u8BA4\u9075\u5FAA\u6574\u68F5\u4EE3\u7406\u6811\u7684\u5BBF\u4E3B\u4E0A\u9650\uFF0Cdeep \u53EA\u80FD\u6536\u7D27\u3002\u4F9D\u8D56\u65E7\u7248\u591A\u5C42\u6D3E\u53D1\u65F6\u53EF\u5207\u6362\u5230\u76F8\u5BF9\u6DF1\u5EA6\uFF0C\u5BBF\u4E3B\u4ECD\u53EF\u62D2\u7EDD\u3002", "After upgrade, deep can only tighten the host limit for the whole tree. Use relative depth for legacy nesting. Host denials still apply.", "\u041F\u043E\u0441\u043B\u0435 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F deep \u043C\u043E\u0436\u0435\u0442 \u043B\u0438\u0448\u044C \u0441\u043D\u0438\u0437\u0438\u0442\u044C \u043B\u0438\u043C\u0438\u0442 \u0445\u043E\u0441\u0442\u0430 \u0434\u043B\u044F \u0432\u0441\u0435\u0433\u043E \u0434\u0435\u0440\u0435\u0432\u0430. \u0414\u043B\u044F \u043F\u0440\u0435\u0436\u043D\u0435\u0433\u043E \u043F\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043E\u0442\u043D\u043E\u0441\u0438\u0442\u0435\u043B\u044C\u043D\u0443\u044E \u0433\u043B\u0443\u0431\u0438\u043D\u0443. \u0425\u043E\u0441\u0442 \u043C\u043E\u0436\u0435\u0442 \u043E\u0442\u043A\u0430\u0437\u0430\u0442\u044C."],
  mode: ["\u59D4\u6D3E\u65B9\u5F0F", "Delegation mode", "\u0414\u0435\u043B\u0435\u0433\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435"],
  smart: ["\u667A\u80FD\u5339\u914D\uFF08\u9ED8\u8BA4\uFF09", "Smart matching (default)", "\u0423\u043C\u043D\u044B\u0439 \u0432\u044B\u0431\u043E\u0440 (\u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E)"],
  legacy: ["\u65E7\u7248\u82F1\u6587\u6307\u5BFC", "Legacy English guidance", "\u041F\u0440\u0435\u0436\u043D\u0438\u0435 \u0438\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438 \u043D\u0430 \u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u043E\u043C"],
  solo: ["\u5355\u667A\u80FD\u4F53", "Solo", "\u0411\u0435\u0437 \u0434\u0435\u043B\u0435\u0433\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F"],
  parallel: ["\u5E76\u884C\u5206\u5DE5", "Parallel tasks", "\u041F\u0430\u0440\u0430\u043B\u043B\u0435\u043B\u044C\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438"],
  panel: ["\u4E13\u5BB6\u72EC\u7ACB\u4F1A\u5BA1", "Independent panel", "\u041D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u044B\u0435 \u044D\u043A\u0441\u043F\u0435\u0440\u0442\u044B"],
  review: ["\u5F00\u53D1\u3001\u72EC\u7ACB\u5BA1\u67E5\u4E0E\u590D\u9A8C", "Implement, review and recheck", "\u0420\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0430 \u0438 \u043D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u0430\u044F \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430"],
  team: ["\u56E2\u961F\u4EFB\u52A1\u4E0E\u4F9D\u8D56", "Team tasks and dependencies", "\u041A\u043E\u043C\u0430\u043D\u0434\u043D\u044B\u0435 \u0437\u0430\u0434\u0430\u0447\u0438 \u0438 \u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u0438"],
  economy: ["\u4F18\u5148\u4F4E\u6210\u672C\u89D2\u8272", "Prefer lower-cost roles", "\u041F\u0440\u0435\u0434\u043F\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u044D\u043A\u043E\u043D\u043E\u043C\u043D\u044B\u0435 \u0440\u043E\u043B\u0438"],
  modeHint: ["\u59D4\u6D3E\u65B9\u5F0F\u53EA\u6307\u5BFC\u6A21\u578B\uFF0C\u4E0D\u4FDD\u8BC1\u6267\u884C\u6216\u8282\u7701\u8D39\u7528\u3002\u7F3A\u5C11\u56E2\u961F\u80FD\u529B\u65F6\u53EA\u80FD\u4F7F\u7528\u5E38\u89C4\u59D4\u6D3E\u3002", "Guidance only. Execution and savings are not guaranteed. Without Teams, only regular delegation is available.", "\u0420\u0435\u0436\u0438\u043C \u0437\u0430\u0434\u0430\u0451\u0442 \u0440\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0430\u0446\u0438\u0438, \u043D\u043E \u043D\u0435 \u0433\u0430\u0440\u0430\u043D\u0442\u0438\u0440\u0443\u0435\u0442 \u0438\u0445 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u0435 \u0438\u043B\u0438 \u044D\u043A\u043E\u043D\u043E\u043C\u0438\u044E. \u0411\u0435\u0437 Teams \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u043E\u0431\u044B\u0447\u043D\u043E\u0435 \u0434\u0435\u043B\u0435\u0433\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435."],
  role: ["\u89D2\u8272", "Role", "\u0420\u043E\u043B\u044C"],
  limits: ["\u89D2\u8272\u9650\u5236", "Role limits", "\u041E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u044F \u0440\u043E\u043B\u0438"],
  missing: ["\u672A\u627E\u5230\u6709\u6548\u9884\u8BBE", "No valid preset", "\u041D\u0435\u0442 \u0434\u0435\u0439\u0441\u0442\u0432\u0443\u044E\u0449\u0435\u0439 \u0440\u043E\u043B\u0438"],
  only: ["\u4EC5\u5141\u8BB8\u4E0B\u5217\u5DE5\u5177", "Allow only these tools", "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u044D\u0442\u0438 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u044B"],
  allow: ["\u5141\u8BB8\u7684\u5DE5\u5177\uFF08\u7559\u7A7A\u5219\u5168\u90E8\u7981\u7528\uFF09", "Allowed tools (empty blocks all)", "\u0420\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u044B (\u043F\u0443\u0441\u0442\u043E \u2014 \u0437\u0430\u043F\u0440\u0435\u0442\u0438\u0442\u044C \u0432\u0441\u0435)"],
  deny: ["\u7981\u6B62\u7684\u5DE5\u5177", "Blocked tools", "\u0417\u0430\u043F\u0440\u0435\u0449\u0451\u043D\u043D\u044B\u0435 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u044B"],
  toolHint: ["\u6BCF\u884C\u4E00\u4E2A\u5DE5\u5177\u540D\u3002\u4EC5\u80FD\u6536\u7D27\u5BBF\u4E3B\u548C\u7236\u7EA7\u6743\u9650\uFF1B\u7981\u7528\u9879\u4F18\u5148\u3002", "One tool name per line. Host and parent limits still apply. Deny rules take precedence.", "\u041F\u043E \u043E\u0434\u043D\u043E\u043C\u0443 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u0443 \u0432 \u0441\u0442\u0440\u043E\u043A\u0435. \u0414\u0435\u0439\u0441\u0442\u0432\u0443\u044E\u0442 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u044F \u0445\u043E\u0441\u0442\u0430 \u0438 \u0440\u043E\u0434\u0438\u0442\u0435\u043B\u044F. \u0417\u0430\u043F\u0440\u0435\u0442 \u0432\u0430\u0436\u043D\u0435\u0435 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u044F."],
  budget: ["\u542F\u7528\u6BCF\u6B21\u6FC0\u6D3B\u7684\u9884\u7B97", "Enforce per-activation budget", "\u041B\u0438\u043C\u0438\u0442\u044B \u043D\u0430 \u043A\u0430\u0436\u0434\u0443\u044E \u0430\u043A\u0442\u0438\u0432\u0430\u0446\u0438\u044E"],
  rounds: ["\u8F6E\u6570\u4E0A\u9650", "Round limit", "\u041B\u0438\u043C\u0438\u0442 \u0440\u0430\u0443\u043D\u0434\u043E\u0432"],
  timeout: ["\u65F6\u9650\uFF08\u6BEB\u79D2\uFF09", "Timeout (ms)", "\u0412\u0440\u0435\u043C\u044F (\u043C\u0441)"],
  budgetHint: ["\u65B0\u5EFA\u3001\u8FFD\u95EE\u548C\u7EED\u8DD1\u5206\u522B\u8BA1\u91CF\u3002\u8F6E\u6570\u7559\u7A7A\u4F7F\u7528\u9884\u8BBE maxRounds\uFF0C\u65F6\u9650\u7559\u7A7A\u4E0D\u8BBE\u8D85\u65F6\u3002\u89E6\u9650\u5373\u505C\u6B62\uFF0C\u65E0\u6CD5\u6267\u884C\u786C\u9650\u5236\u65F6\u62D2\u7EDD\u542F\u52A8\u3002", "Runs, follow-ups and resumes are counted separately. Blank rounds use the preset maxRounds; blank timeout sets no timer. Runs stop at the limit or are refused if enforcement is unavailable.", "\u041D\u043E\u0432\u044B\u0435 \u0437\u0430\u043F\u0443\u0441\u043A\u0438, \u0443\u0442\u043E\u0447\u043D\u0435\u043D\u0438\u044F \u0438 \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0435\u043D\u0438\u044F \u0441\u0447\u0438\u0442\u0430\u044E\u0442\u0441\u044F \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E. \u041F\u0443\u0441\u0442\u043E\u0439 \u043B\u0438\u043C\u0438\u0442 \u0440\u0430\u0443\u043D\u0434\u043E\u0432 \u0431\u0435\u0440\u0451\u0442\u0441\u044F \u0438\u0437 maxRounds, \u043F\u0443\u0441\u0442\u043E\u0435 \u0432\u0440\u0435\u043C\u044F \u2014 \u0431\u0435\u0437 \u0442\u0430\u0439\u043C\u0435\u0440\u0430. \u041F\u0440\u0438 \u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u0438 \u043B\u0438\u043C\u0438\u0442\u0430 \u0437\u0430\u043F\u0443\u0441\u043A \u043E\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u0442\u0441\u044F. \u0415\u0441\u043B\u0438 \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u044C \u043D\u0435\u0432\u043E\u0437\u043C\u043E\u0436\u0435\u043D, \u0437\u0430\u043F\u0443\u0441\u043A \u043E\u0442\u043A\u043B\u043E\u043D\u044F\u0435\u0442\u0441\u044F."],
  save: ["\u4FDD\u5B58\u7B56\u7565", "Save policies", "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043F\u0440\u0430\u0432\u0438\u043B\u0430"],
  saved: ["\u7B56\u7565\u5DF2\u4FDD\u5B58", "Policies saved", "\u041F\u0440\u0430\u0432\u0438\u043B\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u044B"],
  conflict: ["\u7B56\u7565\u5DF2\u5728\u522B\u5904\u66F4\u6539\u3002\u8349\u7A3F\u5DF2\u4FDD\u7559\uFF0C\u8BF7\u5148\u590D\u5236\u6240\u9700\u5185\u5BB9\uFF0C\u518D\u91CD\u65B0\u52A0\u8F7D\u3002", "Policies changed elsewhere. Your draft is intact. Copy your changes before reloading.", "\u041F\u0440\u0430\u0432\u0438\u043B\u0430 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u044B \u0438\u0437\u0432\u043D\u0435. \u0427\u0435\u0440\u043D\u043E\u0432\u0438\u043A \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D. \u0421\u043A\u043E\u043F\u0438\u0440\u0443\u0439\u0442\u0435 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F \u043F\u0435\u0440\u0435\u0434 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435\u043C."],
  unavailable: ["\u4E0D\u53EF\u7528", "Unavailable", "\u041D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E"],
  workspace: ["\u5DE5\u4F5C\u533A", "Workspace", "\u0420\u0430\u0431\u043E\u0447\u0435\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E"],
  select: ["\u9009\u62E9\u5DE5\u4F5C\u533A\u2026", "Select a workspace\u2026", "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E\u2026"],
  none: ["\u6CA1\u6709\u53EF\u8BBF\u95EE\u7684\u5DE5\u4F5C\u533A\u3002", "No workspaces available.", "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0445 \u0440\u0430\u0431\u043E\u0447\u0438\u0445 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432."],
  noRuns: ["\u6B64\u5DE5\u4F5C\u533A\u5C1A\u65E0\u8FD0\u884C\u8BB0\u5F55\u3002", "No runs in this workspace yet.", "\u0412 \u044D\u0442\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435 \u0435\u0449\u0451 \u043D\u0435\u0442 \u0437\u0430\u043F\u0443\u0441\u043A\u043E\u0432."],
  stats: ["\u6309\u89D2\u8272\u7EDF\u8BA1", "By role", "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u043F\u043E \u0440\u043E\u043B\u044F\u043C"],
  samples: ["\u6309\u8BB0\u5F55\u7EDF\u8BA1\u5DF2\u77E5\u503C\uFF08\u6709\u6548\u8BB0\u5F55\u6570 / \u603B\u6570\uFF09\u3002\u5408\u5E76\u56DE\u590D\u4FDD\u7559\u5404\u6761\u56DE\u6267\uFF0C\u5171\u4EAB\u7684\u6A21\u578B\u7528\u91CF\u53EA\u7D2F\u8BA1\u4E00\u6B21\u3002", "Known values only (reported rows / total). Each receipt is listed; shared model usage counts once.", "\u0422\u043E\u043B\u044C\u043A\u043E \u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F (\u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u0441 \u0434\u0430\u043D\u043D\u044B\u043C\u0438 / \u0432\u0441\u0435\u0433\u043E). \u0414\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0435\u0441\u0442\u044C \u0437\u0430\u043F\u0438\u0441\u044C, \u043D\u043E \u043E\u0431\u0449\u0438\u0435 \u0442\u043E\u043A\u0435\u043D\u044B \u043E\u0442\u0432\u0435\u0442\u0430 \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u044E\u0442\u0441\u044F \u043E\u0434\u0438\u043D \u0440\u0430\u0437."],
  count: ["\u6FC0\u6D3B\u6B21\u6570", "Activations", "\u0410\u043A\u0442\u0438\u0432\u0430\u0446\u0438\u0438"],
  received: ["\u5DF2\u63A5\u6536", "Received", "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u043E"],
  running: ["\u8FD0\u884C\u4E2D", "Running", "\u0412\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F"],
  partial: ["\u90E8\u5206\u7ED3\u679C", "Partial", "\u0427\u0430\u0441\u0442\u0438\u0447\u043D\u043E"],
  completed: ["\u5DF2\u5B8C\u6210", "Completed", "\u0413\u043E\u0442\u043E\u0432\u043E"],
  interrupted: ["\u4E2D\u65AD", "Interrupted", "\u041F\u0440\u0435\u0440\u0432\u0430\u043D\u043E"],
  cancelled: ["\u53D6\u6D88", "Cancelled", "\u041E\u0442\u043C\u0435\u043D\u0435\u043D\u043E"],
  failed: ["\u5931\u8D25", "Failed", "\u041E\u0448\u0438\u0431\u043A\u0430"],
  unknown: ["\u65E0\u6CD5\u89C2\u6D4B", "Unobservable", "\u0421\u0442\u0430\u0442\u0443\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D"],
  resumed: ["\u7EED\u8DD1", "Resumed", "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0435\u043D\u0438\u0435"],
  duration: ["\u8017\u65F6\uFF08\u6BEB\u79D2\uFF09", "Duration (ms)", "\u0412\u0440\u0435\u043C\u044F (\u043C\u0441)"],
  tokens: ["Token \u7528\u91CF", "Tokens", "\u0422\u043E\u043A\u0435\u043D\u044B"],
  cost: ["\u8D39\u7528\uFF08\u7F8E\u5143\uFF09", "Cost (USD)", "\u0421\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C (USD)"],
  collaboration: ["\u56E2\u961F\u72B6\u6001", "Team status", "\u041A\u043E\u043C\u0430\u043D\u0434\u0430"],
  history: ["\u6FC0\u6D3B\u660E\u7EC6", "Activation details", "\u0414\u0435\u0442\u0430\u043B\u0438 \u0430\u043A\u0442\u0438\u0432\u0430\u0446\u0438\u0439"],
  instance: ["\u5B9E\u4F8B ID", "Instance ID", "ID \u044D\u043A\u0437\u0435\u043C\u043F\u043B\u044F\u0440\u0430"],
  receipt: ["\u56DE\u6267 ID", "Receipt ID", "ID \u043A\u0432\u0438\u0442\u0430\u043D\u0446\u0438\u0438"],
  result: ["\u7ED3\u679C\u6458\u8981", "Result summary", "\u0418\u0442\u043E\u0433"],
  more: ["\u663E\u793A\u66F4\u591A", "Show more", "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0435\u0449\u0451"],
  restricted: ["\u5BBF\u4E3B\u672A\u63D0\u4F9B\u5DE5\u4F5C\u533A\uFF0C\u6216\u6240\u9009\u5DE5\u4F5C\u533A\u4E0D\u518D\u53EF\u7528\u3002", "The host has no workspace service or the workspace is no longer available.", "\u0421\u043B\u0443\u0436\u0431\u0430 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432 \u0438\u043B\u0438 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B."]
};
function collaborationStrings(language) {
  const index = language === "en" ? 1 : language === "ru" ? 2 : 0;
  return (key) => messages[key][index];
}

// src/client/PresetsPage.module.css
var PresetsPage_default = {
  page: "PresetsPage_page",
  content: "PresetsPage_content",
  header: "PresetsPage_header",
  headingGroup: "PresetsPage_headingGroup",
  title: "PresetsPage_title",
  actions: "PresetsPage_actions",
  rowActions: "PresetsPage_rowActions",
  action: "PresetsPage_action",
  directory: "PresetsPage_directory",
  directoryHeader: "PresetsPage_directoryHeader",
  directoryIcon: "PresetsPage_directoryIcon",
  directoryPath: "PresetsPage_directoryPath",
  hint: "PresetsPage_hint",
  status: "PresetsPage_status",
  list: "PresetsPage_list",
  card: "PresetsPage_card",
  row: "PresetsPage_row",
  avatar: "PresetsPage_avatar",
  cardTitle: "PresetsPage_cardTitle",
  description: "PresetsPage_description",
  cardMeta: "PresetsPage_cardMeta",
  cardHeader: "PresetsPage_cardHeader",
  cardIdentity: "PresetsPage_cardIdentity",
  avatarError: "PresetsPage_avatarError",
  avatarIcon: "PresetsPage_avatarIcon",
  titleArea: "PresetsPage_titleArea",
  titleRow: "PresetsPage_titleRow",
  rowHeading: "PresetsPage_rowHeading",
  rowTitle: "PresetsPage_rowTitle",
  filePill: "PresetsPage_filePill",
  identifier: "PresetsPage_identifier",
  statusBadge: "PresetsPage_statusBadge",
  badge: "PresetsPage_badge",
  statusDot: "PresetsPage_statusDot",
  cardActions: "PresetsPage_cardActions",
  actionDivider: "PresetsPage_actionDivider",
  danger: "PresetsPage_danger",
  cardBody: "PresetsPage_cardBody",
  rowContent: "PresetsPage_rowContent",
  cardErrorBox: "PresetsPage_cardErrorBox",
  cardErrorHeader: "PresetsPage_cardErrorHeader",
  cardErrorText: "PresetsPage_cardErrorText",
  unstructuredNotice: "PresetsPage_unstructuredNotice",
  metaChip: "PresetsPage_metaChip",
  chipIcon: "PresetsPage_chipIcon",
  chipLabel: "PresetsPage_chipLabel",
  chipValue: "PresetsPage_chipValue",
  errorSummary: "PresetsPage_errorSummary",
  diagnostic: "PresetsPage_diagnostic",
  catalogError: "PresetsPage_catalogError",
  errorLink: "PresetsPage_errorLink",
  errorTitle: "PresetsPage_errorTitle",
  errorText: "PresetsPage_errorText",
  fieldError: "PresetsPage_fieldError",
  notice: "PresetsPage_notice",
  empty: "PresetsPage_empty",
  emptyIcon: "PresetsPage_emptyIcon",
  emptyTitle: "PresetsPage_emptyTitle",
  form: "PresetsPage_form",
  field: "PresetsPage_field",
  fieldHeader: "PresetsPage_fieldHeader",
  toggleCustom: "PresetsPage_toggleCustom",
  label: "PresetsPage_label",
  input: "PresetsPage_input",
  control: "PresetsPage_control",
  advancedToggle: "PresetsPage_advancedToggle",
  body: "PresetsPage_body",
  source: "PresetsPage_source",
  advanced: "PresetsPage_advanced",
  advancedFields: "PresetsPage_advancedFields",
  formFooter: "PresetsPage_formFooter",
  confirmText: "PresetsPage_confirmText",
  sections: "PresetsPage_sections",
  sectionLink: "PresetsPage_sectionLink",
  command: "PresetsPage_command",
  runToggle: "PresetsPage_runToggle",
  toggleRow: "PresetsPage_toggleRow",
  policyGroup: "PresetsPage_policyGroup",
  columns: "PresetsPage_columns",
  workspace: "PresetsPage_workspace",
  run: "PresetsPage_run",
  metrics: "PresetsPage_metrics"
};

// src/client/Collaboration.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function PolicyEditor({ state, controller }) {
  const { policy, busy, policyFailure: failure, policyDirty: dirty } = state;
  const t = stringsFor(state.language);
  const tr = collaborationStrings(state.language);
  const prefix = (0, import_react.useId)();
  const error = (0, import_react.useRef)(null);
  const [selected, setSelected] = (0, import_react.useState)("");
  const [confirm, setConfirm] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    if (failure) error.current?.focus();
  }, [failure]);
  const entries = state.list?.entries.filter((entry) => !entry.error) ?? [];
  const roles = [.../* @__PURE__ */ new Set([...entries.map((entry) => entry.id), ...Object.keys(policy?.roles ?? {})])];
  const id = roles.includes(selected) ? selected : roles[0] ?? "";
  const role = policy && Object.hasOwn(policy.roles, id) ? policy.roles[id] : roleDraft();
  const change = (patch) => {
    if (policy && id) controller.changePolicy({ ...policy, roles: { ...policy.roles, [id]: { ...role, ...patch } } });
  };
  const select = (key, options) => policy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.field, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: PresetsPage_default.label, htmlFor: `${prefix}-${key}`, children: tr(key === "depthPolicy" ? "depth" : "mode") }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "select",
      {
        className: PresetsPage_default.control,
        id: `${prefix}-${key}`,
        name: key,
        value: policy[key],
        "aria-describedby": `${prefix}-${key}-hint`,
        onChange: (event) => controller.changePolicy({ ...policy, [key]: event.currentTarget.value }),
        children: options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: option, children: tr(option) }, option))
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.hint, id: `${prefix}-${key}-hint`, children: tr(key === "depthPolicy" ? "depthHint" : "modeHint") })
  ] });
  const toggle = (key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: PresetsPage_default.toggleRow, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", name: key, checked: role[key], onChange: (event) => change({ [key]: event.currentTarget.checked }) }),
    tr(key === "restrictTools" ? "only" : "budget")
  ] });
  const tools = (key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.field, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: PresetsPage_default.label, htmlFor: `${prefix}-${key}`, children: tr(key === "allowTools" ? "allow" : "deny") }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "textarea",
      {
        id: `${prefix}-${key}`,
        name: key,
        className: PresetsPage_default.control,
        value: role[key],
        rows: 3,
        spellCheck: false,
        "aria-describedby": `${prefix}-tools`,
        onChange: (event) => change({ [key]: event.currentTarget.value })
      }
    )
  ] });
  const number = (key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.field, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: PresetsPage_default.label, htmlFor: `${prefix}-${key}`, children: tr(key === "maxRounds" ? "rounds" : "timeout") }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "input",
      {
        id: `${prefix}-${key}`,
        name: key,
        className: PresetsPage_default.control,
        type: "number",
        inputMode: "numeric",
        min: 1,
        max: 2147483647,
        step: 1,
        placeholder: key === "maxRounds" ? entries.find((entry) => entry.id === id)?.fields.maxRounds : void 0,
        "aria-describedby": `${prefix}-budget`,
        value: role[key],
        onChange: (event) => change({ [key]: event.currentTarget.value })
      }
    )
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { className: PresetsPage_default.form, method: "post", "aria-label": tr("policy"), onSubmit: (event) => {
    event.preventDefault();
    if (dirty && !confirm) void controller.editPolicy(true);
  }, children: [
    failure && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "alert", ref: error, tabIndex: -1, className: PresetsPage_default.errorSummary, children: failure.code === "conflict" ? tr("conflict") : `${t.errorActionIncomplete} ${failure.error}` }),
    policy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { className: PresetsPage_default.policyGroup, disabled: busy || confirm, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: tr("policy") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.hint, children: tr("scope") }),
      select("depthPolicy", ["host", "relative", "root"]),
      select("delegationMode", ["smart", "legacy", "solo", "parallel", "panel", "review", "team", "economy"])
    ] }),
    policy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { className: PresetsPage_default.policyGroup, disabled: busy || confirm, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: tr("limits") }),
      !id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.hint, children: t.emptyTitle }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.field, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: PresetsPage_default.label, htmlFor: `${prefix}-role`, children: tr("role") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { className: PresetsPage_default.control, id: `${prefix}-role`, name: "role", value: id, onChange: (event) => setSelected(event.currentTarget.value), children: roles.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: name, children: [
            name,
            entries.some((e) => e.id === name) ? "" : ` (${tr("missing")})`
          ] }, name)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { id: `${prefix}-tools`, className: PresetsPage_default.hint, children: tr("toolHint") }),
        toggle("restrictTools"),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.columns, children: [
          role.restrictTools && tools("allowTools"),
          tools("denyTools")
        ] }),
        toggle("budgetEnabled"),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { id: `${prefix}-budget`, className: PresetsPage_default.hint, children: tr("budgetHint") }),
        role.budgetEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.columns, children: [
          number("maxRounds"),
          number("timeoutMs")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", { className: PresetsPage_default.formFooter, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.hint, role: "status", children: confirm ? t.discardRefreshText : busy ? dirty ? t.saving : t.refreshing : state.policySaved ? tr("saved") : dirty ? t.unsavedChanges : policy ? t.noChanges : "" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.actions, children: [
        confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: PresetsPage_default.command, onClick: () => setConfirm(false), children: t.cancel }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: PresetsPage_default.command, disabled: busy, onClick: () => {
          if (dirty && !confirm) setConfirm(true);
          else {
            setConfirm(false);
            void controller.editPolicy();
          }
        }, children: confirm ? t.discardChanges : t.refresh }),
        !confirm && policy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: PresetsPage_default.command, "data-primary": true, disabled: busy || !dirty, children: tr("save") })
      ] })
    ] })
  ] });
}
function metric(label, value) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: value })
  ] });
}
function RunHistory({ state, controller }) {
  const { workspaces, workspaceId, dashboard, runsLoading: loading, runsFailure: failure } = state;
  const t = stringsFor(state.language);
  const tr = collaborationStrings(state.language);
  const id = (0, import_react.useId)();
  const [limit, setLimit] = (0, import_react.useState)(25);
  const runs = dashboard?.runs ?? [];
  const totals = summarizeRuns(runs);
  const unavailable = tr("unavailable");
  const locale = state.language ?? "zh";
  const format = new Intl.NumberFormat(locale, { maximumSignificantDigits: 12 });
  const value = (number) => number == null ? unavailable : format.format(number);
  const sample = (data, all) => data.count ? `${value(data.total)} (${data.count}/${all})` : unavailable;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.form, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.workspace, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: PresetsPage_default.field, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: PresetsPage_default.label, htmlFor: id, children: tr("workspace") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { id, className: PresetsPage_default.control, disabled: !workspaces?.length, value: workspaceId ?? "", onChange: (event) => {
          setLimit(25);
          void controller.showRuns(event.currentTarget.value || void 0);
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "", children: tr("select") }),
          workspaces?.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: item.id, children: [
            item.title || item.id,
            workspaces.some((other) => other.id !== item.id && other.title === item.title) ? ` \xB7 ${item.id}` : ""
          ] }, item.id))
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: PresetsPage_default.command, disabled: loading, onClick: () => {
        void controller.showRuns(failure ? void 0 : workspaceId);
      }, children: t.refresh })
    ] }),
    loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.status, role: "status", children: t.refreshing }),
    failure && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.errorText, role: "alert", children: failure.code === "workspace_unavailable" ? tr("restricted") : `${t.errorReadFailed} ${failure.error}` }),
    !loading && !failure && !workspaces?.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.empty, role: "status", children: tr("none") }),
    dashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: PresetsPage_default.status, role: "status", children: [
        tr("collaboration"),
        ": ",
        dashboard.team || unavailable
      ] }),
      !runs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.empty, role: "status", children: tr("noRuns") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: PresetsPage_default.field, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: PresetsPage_default.rowTitle, children: tr("stats") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: PresetsPage_default.hint, children: tr("samples") }),
          Array.from(totals, ([role, row]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { className: PresetsPage_default.run, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { className: PresetsPage_default.rowTitle, children: role }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", { className: PresetsPage_default.metrics, children: [
              metric(tr("count"), row.count),
              metric(tr("completed"), row.completed),
              metric(tr("failed"), row.failed),
              metric(tr("cancelled"), row.cancelled),
              metric(tr("interrupted"), row.interrupted),
              metric(tr("resumed"), row.resumed),
              metric(tr("duration"), sample(row.durationMs, row.count)),
              metric(tr("tokens"), sample(row.tokens, row.count)),
              metric(tr("cost"), sample(row.costUsd, row.count))
            ] })
          ] }, role))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: PresetsPage_default.field, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { className: PresetsPage_default.rowTitle, children: [
            tr("history"),
            " (",
            runs.length,
            ")"
          ] }),
          runs.slice(0, limit).map((run, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { className: PresetsPage_default.run, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", { className: PresetsPage_default.runToggle, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: run.role }),
              " \xB7 ",
              tr(run.status),
              run.resumed && ` \xB7 ${tr("resumed")}`,
              " \xB7 ",
              new Date(run.startedAt).toLocaleString(locale)
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", { className: PresetsPage_default.metrics, children: [
              metric(tr("instance"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: run.agentId })),
              run.receiptId && metric(tr("receipt"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: run.receiptId })),
              metric(tr("duration"), value(run.durationMs)),
              metric(tr("tokens"), value(run.tokens)),
              metric(tr("cost"), value(run.costUsd)),
              metric(tr("collaboration"), run.team || unavailable)
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: PresetsPage_default.status, children: [
              tr("result"),
              ": ",
              run.result || unavailable
            ] })
          ] }, `${workspaceId}:${run.agentId}:${run.startedAt}:${index}`)),
          limit < runs.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: PresetsPage_default.command, onClick: () => setLimit(limit + 25), children: tr("more") })
        ] })
      ] })
    ] })
  ] });
}

// src/client/PresetsPage.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function WarningIcon({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className, width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: "12", y1: "9", x2: "12", y2: "13" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: "12", y1: "17", x2: "12.01", y2: "17" })
  ] });
}
function FolderIcon({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className, width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" }) });
}
function ModelIcon({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className, width: "13", height: "13", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "4", y: "4", width: "16", height: "16", rx: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "9", y: "9", width: "6", height: "6" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" })
  ] });
}
function ThinkingIcon({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className, width: "13", height: "13", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 18h6" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M10 22h4" })
  ] });
}
function BackgroundIcon({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className, width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "12", r: "10" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("polyline", { points: "12 6 12 12 16 14" })
  ] });
}
function DeepIcon({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className, width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "6", cy: "6", r: "3" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "6", cy: "18", r: "3" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "18", cy: "9", r: "3" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M6 9v6" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 9h3a3 3 0 0 1 3 3v-3" })
  ] });
}
function RoundsIcon({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className, width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m17 2 4 4-4 4" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m7 22-4-4 4-4" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M21 13v1a4 4 0 0 1-4 4H3" })
  ] });
}
function EmptyIcon({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className, width: "40", height: "40", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "3", y: "11", width: "18", height: "10", rx: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "5", r: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 7v4" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: "8", y1: "16", x2: "8.01", y2: "16" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: "16", y1: "16", x2: "16.01", y2: "16" })
  ] });
}
function AgentAvatar({ name, isError }) {
  if (isError) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `${PresetsPage_default.avatar} ${PresetsPage_default.avatarError}`, "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(WarningIcon, { className: PresetsPage_default.avatarIcon }) });
  }
  const initial = name.trim().slice(0, 1).toUpperCase();
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: PresetsPage_default.avatar, "aria-hidden": "true", children: initial || "?" });
}
function PresetsPage({ controller }) {
  const state = (0, import_react2.useSyncExternalStore)(controller.subscribe, controller.getSnapshot);
  const t = stringsFor(state.language);
  const tr = collaborationStrings(state.language);
  const section = state.section ?? "presets";
  const { draft, confirmation, busy } = state;
  const issue = section === "presets" ? state.failure ?? state.listError : section === "policy" ? state.listError : void 0;
  const failure = issue?.field === "id" ? { ...issue, field: "name" } : issue;
  const prefix = (0, import_react2.useId)();
  const heading = (0, import_react2.useRef)(null);
  const errorSummary = (0, import_react2.useRef)(null);
  const [customModelMode, setCustomModelMode] = (0, import_react2.useState)(false);
  const view = draft ? `${draft.mode}:${draft.original?.id ?? ""}` : "list";
  (0, import_react2.useEffect)(() => {
    controller.open();
    return () => controller.clearRuns();
  }, [controller]);
  (0, import_react2.useEffect)(() => {
    heading.current?.focus();
  }, [view]);
  (0, import_react2.useEffect)(() => {
    setCustomModelMode(false);
  }, [view]);
  (0, import_react2.useEffect)(() => {
    if (failure) {
      if (["deep", "background", "maxRounds"].includes(failure.field ?? "")) controller.advanced(true);
      errorSummary.current?.focus();
    }
  }, [controller, failure]);
  const fieldId = (key) => `${prefix}-${key}`;
  const fieldError = (key) => failure?.field === key ? failure.error : void 0;
  const common = (key) => ({ id: fieldId(key), disabled: busy, "aria-invalid": Boolean(fieldError(key)), "aria-describedby": `${fieldId(key)}-hint${fieldError(key) ? ` ${fieldId(key)}-error` : ""}` });
  const field = (key, hint, control, extraHeader) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.field, "data-state": fieldError(key) ? "error" : busy ? "disabled" : void 0, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.fieldHeader, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { className: PresetsPage_default.label, htmlFor: fieldId(key), children: t.labels[key] }),
      extraHeader
    ] }),
    control,
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.hint, id: `${fieldId(key)}-hint`, children: hint }),
    fieldError(key) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.fieldError, id: `${fieldId(key)}-error`, children: fieldError(key) })
  ] });
  const input = (key, hint, extra = {}) => field(
    key,
    hint,
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Input, { ...common(key), ...extra, className: PresetsPage_default.input, value: draft?.fields[key] ?? "", onChange: (event) => controller.field(key, event.target.value) })
  );
  const select = (key, hint, options, disabled = false) => field(
    key,
    hint,
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("select", { ...common(key), disabled: disabled || busy, className: PresetsPage_default.control, value: draft?.fields[key] ?? "", onChange: (event) => controller.field(key, event.target.value), children: options.map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value, children: label }, value)) })
  );
  const editable = draft?.mode === "create" || draft?.mode === "copy";
  const raw = draft?.mode === "repair";
  const summaryField = failure?.field && failure.field in t.labels ? raw && failure.field !== "source" ? "source" : failure.field : void 0;
  const catalogGroups = state.catalog?.groups ?? [];
  const defaultModelSelection = state.catalog?.default;
  const defaultModelLabel = defaultModelSelection ? t.inheritDefaultRoute(`${defaultModelSelection.provider}/${defaultModelSelection.model}`) : t.inheritDefault;
  const currentModel = draft?.fields[key_of("model")] ?? "";
  function key_of(k) {
    return k;
  }
  const isModelInCatalog = currentModel === "" || catalogGroups.some((g) => g.models.some((m) => `${g.id}/${m.id}` === currentModel));
  const onModelChange = (nextModel) => {
    controller.field("model", nextModel);
    const effectiveRoute = nextModel || (defaultModelSelection ? `${defaultModelSelection.provider}/${defaultModelSelection.model}` : "");
    let targetModelObj;
    for (const group of catalogGroups) {
      for (const m of group.models) {
        if (`${group.id}/${m.id}` === effectiveRoute) {
          targetModelObj = m;
          break;
        }
      }
      if (targetModelObj) break;
    }
    if (targetModelObj) {
      const efforts = targetModelObj.reasoning?.efforts ?? [];
      if (efforts.length === 0) {
        if (draft?.fields.thinking) controller.field("thinking", "");
      } else if (draft?.fields.thinking && !efforts.some((e) => e.id === draft.fields.thinking)) {
        controller.field("thinking", "");
      }
    }
  };
  const effectiveModelRoute = currentModel || (defaultModelSelection ? `${defaultModelSelection.provider}/${defaultModelSelection.model}` : "");
  let effectiveModelObj;
  for (const group of catalogGroups) {
    for (const m of group.models) {
      if (`${group.id}/${m.id}` === effectiveModelRoute) {
        effectiveModelObj = m;
        break;
      }
    }
    if (effectiveModelObj) break;
  }
  let thinkingOptions = [];
  let thinkingHint = t.thinkingHint;
  let thinkingDisabled = false;
  if (effectiveModelObj) {
    const reasoning = effectiveModelObj.reasoning;
    if (reasoning?.efforts && reasoning.efforts.length > 0) {
      const defaultEffortNote = reasoning.defaultEffort ? ` (${reasoning.defaultEffort})` : "";
      thinkingOptions = [
        ["", t.inheritDefaultWithNote(defaultEffortNote)],
        ...reasoning.efforts.map((e) => [
          e.id,
          e.name && e.name.toLowerCase() !== e.id.toLowerCase() ? `${e.name} (${e.id})` : e.id
        ])
      ];
      if (draft?.fields.thinking && !thinkingOptions.some(([val]) => val === draft.fields.thinking)) {
        thinkingOptions.push([draft.fields.thinking, t.thinkingUnlisted(draft.fields.thinking)]);
      }
      thinkingHint = t.thinkingHintEfforts(reasoning.efforts.map((e) => e.id).join(" / "));
    } else {
      thinkingOptions = [["", t.thinkingUnsupportedOption]];
      if (draft?.fields.thinking) {
        thinkingOptions.push([draft.fields.thinking, t.thinkingUnsupportedValue(draft.fields.thinking)]);
      }
      thinkingHint = t.thinkingUnsupportedHint(effectiveModelObj.name);
      thinkingDisabled = true;
    }
  } else {
    const fallbackLevels = ["off", "low", "medium", "high", "xhigh", "max"];
    thinkingOptions = [
      ["", t.thinkingInheritDeployment],
      ...fallbackLevels.map((l) => [l, l])
    ];
    if (draft?.fields.thinking && !thinkingOptions.some(([val]) => val === draft.fields.thinking)) {
      thinkingOptions.push([draft.fields.thinking, draft.fields.thinking]);
    }
    if (state.catalogStatus === "loading") {
      thinkingHint = t.thinkingLoading;
    } else if (currentModel !== "") {
      thinkingHint = t.thinkingFallbackHint;
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: PresetsPage_default.page, "data-view": draft?.mode ?? (section === "presets" ? "list" : section), "aria-busy": busy || state.status === "loading" || state.runsLoading, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.content, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: PresetsPage_default.header, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.headingGroup, children: [
          draft && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, variant: "ghost", disabled: busy, onClick: () => controller.discard("list"), children: t.backToList }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h1", { ref: heading, tabIndex: -1, className: PresetsPage_default.title, children: draft ? t.titles[draft.mode] : t.agentsTitle }),
          draft?.mode === "copy" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.hint, children: t.copiedFrom(draft.original?.id ?? "") })
        ] }),
        section === "presets" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.actions, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, variant: "outline", disabled: busy || state.status === "loading", onClick: () => controller.discard("refresh"), children: state.status === "loading" ? t.refreshing : t.refresh }),
          !draft && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, variant: "primary", disabled: busy || state.status !== "ready", onClick: () => controller.start("create"), children: t.createAgent })
        ] })
      ] }),
      !draft && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("nav", { className: PresetsPage_default.sections, "aria-label": t.agentsTitle, children: ["presets", "policy", "runs"].map((key) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "button",
        {
          type: "button",
          className: PresetsPage_default.sectionLink,
          "aria-pressed": section === key,
          disabled: busy,
          onClick: () => {
            if (section !== key) void controller.selectSection(key);
          },
          children: [
            tr(key),
            key === "policy" && state.policyDirty && ` \xB7 ${t.unsavedChanges}`
          ]
        },
        key
      )) }),
      section !== "runs" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.directory, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.directoryHeader, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(FolderIcon, { className: PresetsPage_default.directoryIcon }),
          state.list && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.directoryPath, children: t.directory(state.list.directory) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.hint, children: t.directoryHint })
      ] }),
      failure && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { ref: errorSummary, tabIndex: -1, role: "alert", className: PresetsPage_default.errorSummary, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.errorTitle, children: state.failure ? t.errorActionIncomplete : t.errorReadFailed }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.errorText, children: failure.error }),
        draft && summaryField && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("a", { className: PresetsPage_default.errorLink, href: `#${fieldId(summaryField)}`, onClick: (event) => {
          event.preventDefault();
          document.getElementById(fieldId(summaryField))?.focus();
        }, children: t.checkField(t.labels[summaryField]) }),
        draft && failure.code === "source_required" && draft.mode === "edit" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, onClick: () => controller.discard("repair"), children: t.goToRepair })
      ] }),
      section === "presets" && state.notice && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.notice, role: "status", children: state.notice }),
      section === "policy" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(PolicyEditor, { state, controller }) : section === "runs" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RunHistory, { state, controller }) : !draft ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        state.status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.status, role: "status", children: t.loadingPresets }),
        state.status === "error" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.hint, children: t.refreshFailed(Boolean(state.list)) }),
        state.status === "ready" && state.list?.entries.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.empty, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(EmptyIcon, { className: PresetsPage_default.emptyIcon }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { className: PresetsPage_default.emptyTitle, children: t.emptyTitle }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.hint, children: t.emptyHint }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, variant: "primary", onClick: () => controller.start("create"), children: t.createAgent })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: PresetsPage_default.list, children: (() => {
          const canToggleList = Boolean(state.list?.canToggle);
          const disabledSet = new Set(state.list?.disabledAgents ?? []);
          return state.list?.entries.map((entry) => {
            const displayName = entry.fields.display_name || entry.id;
            const isThinkingActive = Boolean(entry.fields.thinking && entry.fields.thinking !== "off");
            const thinkingValue = entry.fields.thinking || t.inheritDefault;
            const modelValue = entry.fields.model || t.inheritDefault;
            const isDisabled = !entry.error && disabledSet.has(entry.id);
            const canToggle = canToggleList && !entry.error;
            const isToggling = (state.togglingIds ?? []).includes(entry.id);
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "article",
              {
                className: `${PresetsPage_default.card} ${PresetsPage_default.row}`,
                "data-state": entry.error ? "error" : isDisabled ? "disabled" : "ready",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.cardHeader, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.cardIdentity, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(AgentAvatar, { name: displayName, isError: Boolean(entry.error) }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: PresetsPage_default.titleArea, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `${PresetsPage_default.rowHeading} ${PresetsPage_default.titleRow}`, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { className: `${PresetsPage_default.rowTitle} ${PresetsPage_default.cardTitle}`, children: displayName }),
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `${PresetsPage_default.identifier} ${PresetsPage_default.filePill}`, children: `${entry.id}.md` }),
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                          "span",
                          {
                            className: `${PresetsPage_default.badge} ${PresetsPage_default.statusBadge}`,
                            "data-status": entry.error ? "error" : isDisabled ? "disabled" : entry.structured ? "ready" : "unstructured",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.statusDot, "aria-hidden": "true" }),
                              entry.error ? t.statusBadgeError : isDisabled ? t.statusBadgeDisabled : entry.structured ? t.statusBadgeReady : t.statusBadgeRaw
                            ]
                          }
                        ),
                        !entry.error && isDisabled && !entry.structured && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: `${PresetsPage_default.badge} ${PresetsPage_default.statusBadge}`, "data-status": "unstructured", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.statusDot, "aria-hidden": "true" }),
                          t.statusBadgeRaw
                        ] })
                      ] }) })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `${PresetsPage_default.rowActions} ${PresetsPage_default.cardActions}`, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        import_dsh_client_ui_primitives.Button,
                        {
                          type: "button",
                          className: PresetsPage_default.action,
                          variant: "outline",
                          "aria-label": t.editAria(entry.id, Boolean(entry.error)),
                          disabled: busy || state.status !== "ready",
                          onClick: () => controller.start(entry.error || !entry.structured ? "repair" : "edit", entry),
                          children: entry.error ? t.titles.repair : entry.structured ? t.editAction : t.statusBadgeRaw
                        }
                      ),
                      !entry.error && entry.structured && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        import_dsh_client_ui_primitives.Button,
                        {
                          type: "button",
                          className: PresetsPage_default.action,
                          variant: "outline",
                          "aria-label": t.copyAria(entry.id),
                          disabled: busy || state.status !== "ready",
                          onClick: () => controller.start("copy", entry),
                          children: t.copyAction
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        import_dsh_client_ui_primitives.Button,
                        {
                          type: "button",
                          className: `${PresetsPage_default.action} ${PresetsPage_default.danger}`,
                          "aria-label": t.deleteAria(entry.id),
                          disabled: busy || state.status !== "ready",
                          onClick: () => controller.askDelete(entry),
                          children: t.deleteAction
                        }
                      ),
                      canToggle && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.actionDivider, "aria-hidden": "true" }),
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                          import_dsh_client_ui_primitives.Switch,
                          {
                            checked: !isDisabled,
                            label: t.toggleAria(entry.id, !isDisabled),
                            title: isDisabled ? t.enableHint : t.disableHint,
                            disabled: busy || state.status !== "ready" || isToggling,
                            onChange: (next) => {
                              void controller.toggle(entry, next);
                            }
                          }
                        )
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `${PresetsPage_default.rowContent} ${PresetsPage_default.cardBody}`, children: entry.error ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.cardErrorBox, role: "alert", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.cardErrorHeader, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(WarningIcon, {}),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t.parseError })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: `${PresetsPage_default.errorText} ${PresetsPage_default.cardErrorText}`, children: entry.error })
                  ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.description, "data-empty": !entry.fields.description, children: entry.fields.description || t.descriptionEmpty }),
                    !entry.structured && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.unstructuredNotice, children: t.unstructuredNotice })
                  ] }) }),
                  !entry.error && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.cardMeta, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: PresetsPage_default.metaChip, "data-kind": "model", title: t.modelRouteTitle(modelValue), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ModelIcon, { className: PresetsPage_default.chipIcon }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.chipLabel, children: t.modelChipLabel }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.chipValue, children: modelValue })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                      "span",
                      {
                        className: PresetsPage_default.metaChip,
                        "data-kind": "thinking",
                        "data-active": isThinkingActive ? "true" : "false",
                        "data-level": entry.fields.thinking || "default",
                        title: t.thinkingChipTitle(thinkingValue),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ThinkingIcon, { className: PresetsPage_default.chipIcon }),
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.chipLabel, children: t.thinkingChipLabel }),
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.chipValue, children: thinkingValue })
                        ]
                      }
                    ),
                    entry.fields.background && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                      "span",
                      {
                        className: PresetsPage_default.metaChip,
                        "data-kind": "background",
                        title: entry.fields.background === "true" ? t.backgroundContinuousTitle : t.backgroundOnceTitle,
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BackgroundIcon, { className: PresetsPage_default.chipIcon }),
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.chipValue, children: entry.fields.background === "true" ? t.backgroundContinuous : t.backgroundForeground })
                        ]
                      }
                    ),
                    entry.fields.deep !== void 0 && entry.fields.deep !== "" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                      "span",
                      {
                        className: PresetsPage_default.metaChip,
                        "data-kind": "deep",
                        title: entry.fields.deep === "0" ? t.deepLeafTitle : t.deepDispatchTitle(entry.fields.deep),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(DeepIcon, { className: PresetsPage_default.chipIcon }),
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.chipValue, children: entry.fields.deep === "0" ? t.deepLeaf : t.deepValue(entry.fields.deep) })
                        ]
                      }
                    ),
                    entry.fields.maxRounds && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                      "span",
                      {
                        className: PresetsPage_default.metaChip,
                        "data-kind": "rounds",
                        title: t.roundsTitle(entry.fields.maxRounds),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RoundsIcon, { className: PresetsPage_default.chipIcon }),
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: PresetsPage_default.chipValue, children: t.roundsValue(entry.fields.maxRounds) })
                        ]
                      }
                    )
                  ] })
                ]
              },
              entry.id
            );
          });
        })() })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("form", { className: PresetsPage_default.form, onSubmit: (event) => {
        event.preventDefault();
        void controller.save();
      }, children: [
        input("name", editable ? t.nameHintEditable : t.nameHintFixed, { readOnly: !editable, required: true }),
        raw ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          draft.original?.error && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.diagnostic, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.errorTitle, children: t.diagnosticTitle }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.errorText, children: draft.original.error })
          ] }),
          field("source", t.sourceHint(draft.original.id), /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("textarea", { ...common("source"), className: `${PresetsPage_default.control} ${PresetsPage_default.source}`, value: draft.source, spellCheck: false, onChange: (event) => controller.text("source", event.target.value) }))
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          input("display_name", t.displayNameHint),
          input("description", t.descriptionHint),
          customModelMode ? field(
            "model",
            t.customModelHint,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Input, { ...common("model"), className: PresetsPage_default.input, placeholder: t.customModelPlaceholder, value: currentModel, onChange: (event) => onModelChange(event.target.value) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: PresetsPage_default.toggleCustom, onClick: () => setCustomModelMode(false), children: t.selectFromList })
          ) : field(
            "model",
            t.catalogModelHint,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "select",
              {
                ...common("model"),
                className: PresetsPage_default.control,
                value: currentModel,
                onChange: (event) => {
                  const val = event.target.value;
                  if (val === "__custom__") setCustomModelMode(true);
                  else onModelChange(val);
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: defaultModelLabel }),
                  catalogGroups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("optgroup", { label: group.name, children: group.models.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: `${group.id}/${m.id}`, children: [
                    m.name,
                    " (",
                    group.id,
                    "/",
                    m.id,
                    ")"
                  ] }, `${group.id}/${m.id}`)) }, group.id)),
                  !isModelInCatalog && currentModel !== "" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("optgroup", { label: t.notInCatalogGroup, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: currentModel, children: currentModel }) }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "__custom__", children: t.customInputOption })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: PresetsPage_default.toggleCustom, onClick: () => setCustomModelMode(true), children: t.customInputButton })
          ),
          state.catalogStatus === "loading" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.hint, role: "status", children: t.loadingCatalog }),
          state.catalogError && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.catalogError, role: "status", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.errorText, children: t.catalogError(state.catalogError) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.hint, children: t.catalogErrorHint }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, disabled: busy || state.catalogStatus === "loading", onClick: () => {
              void controller.loadModels();
            }, children: t.retryCatalog })
          ] }),
          state.catalog?.failures?.map((item) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.errorText, children: t.catalogFailure(item.name, item.message) }, item.id)),
          select("thinking", thinkingHint, thinkingOptions, thinkingDisabled),
          field("body", t.bodyHint, /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("textarea", { ...common("body"), className: `${PresetsPage_default.control} ${PresetsPage_default.body}`, value: draft.body, onChange: (event) => controller.text("body", event.target.value) })),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("details", { className: PresetsPage_default.advanced, open: draft.advanced, onToggle: (event) => controller.advanced(event.currentTarget.open), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("summary", { className: PresetsPage_default.advancedToggle, children: t.advancedTitle }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.advancedFields, children: [
              input("deep", t.deepHint, { type: "number", min: 0, step: 1, placeholder: t.deepPlaceholder }),
              select("background", t.backgroundHint, [["", t.backgroundInheritOption], ["false", t.backgroundFalseOption], ["true", t.backgroundTrueOption]]),
              input("maxRounds", t.maxRoundsHint, { type: "number", min: 1, step: 1, placeholder: t.maxRoundsPlaceholder })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("footer", { className: PresetsPage_default.formFooter, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.hint, role: "status", children: busy ? t.saving : isDirty(draft) ? t.unsavedChanges : t.noChanges }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.actions, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, variant: "outline", disabled: busy, onClick: () => controller.discard("list"), children: t.cancel }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "submit", className: PresetsPage_default.action, variant: "primary", disabled: busy || !editable && !isDirty(draft), children: busy ? t.saving : t.savePreset })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_dsh_client_ui_primitives.Modal, { open: Boolean(confirmation), onClose: () => controller.cancelConfirmation(), title: confirmation?.kind === "delete" ? t.deleteConfirmTitle(confirmation.entry.id) : confirmation?.kind === "display" ? t.displayNameConfirmTitle : t.discardConfirmTitle, closeLabel: t.closeLabel, footer: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: PresetsPage_default.actions, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, "data-modal-autofocus": true, disabled: busy, onClick: () => controller.cancelConfirmation(), children: t.cancel }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.Button, { type: "button", className: PresetsPage_default.action, variant: "primary", disabled: busy, onClick: () => {
        void controller.confirm();
      }, children: confirmation?.kind === "delete" ? t.confirmDelete : confirmation?.kind === "display" ? t.confirmSave : t.discardChanges })
    ] }), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.confirmText, children: confirmation?.kind === "delete" ? t.deleteConfirmText(confirmation.entry.id) : confirmation?.kind === "display" ? t.displayNameConfirmText : confirmation?.kind === "discard" && confirmation.action === "refresh" ? t.discardRefreshText : confirmation?.kind === "discard" && confirmation.action === "repair" ? t.discardRepairText : t.discardListText }),
      confirmation?.kind === "delete" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.directoryPath, children: t.directory(state.list?.directory ?? "") }),
      confirmation?.kind === "display" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: PresetsPage_default.directoryPath, children: t.confirmTarget(confirmation.request.id) })
    ] })
  ] });
}

// src/client/index.ts
var PANEL_ID = "subagent-presets";
var PANEL_LABEL = "\u5B50\u667A\u80FD\u4F53";
var inject = ["slots", "layout", "connection", "remote"];
function requestCatalog(ctx) {
  const models = ctx.get("remote:models") ?? ctx.get("remote.models");
  if (typeof models?.catalog === "function") return models.catalog();
  const session = ctx.get("remote:session") ?? ctx.get("remote.session");
  if (typeof session?.modelCatalog === "function") return session.modelCatalog();
  throw new Error("Model catalog service unavailable");
}
function SubagentIcon({ size }) {
  const edge = typeof size === "number" && size > 0 ? size : 16;
  return (0, import_react3.createElement)(
    "svg",
    {
      width: edge,
      height: edge,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    (0, import_react3.createElement)("circle", { cx: 6.5, cy: 5, r: 2 }),
    (0, import_react3.createElement)("path", { d: "M6.5 7v12" }),
    (0, import_react3.createElement)("path", { d: "M6.5 11c3.5 0 3.5-4.5 7-4.5" }),
    (0, import_react3.createElement)("path", { d: "M6.5 11c3.5 0 3.5 4.5 7 4.5" }),
    (0, import_react3.createElement)("circle", { cx: 16.5, cy: 6.5, r: 2 }),
    (0, import_react3.createElement)("circle", { cx: 16.5, cy: 15.5, r: 2 })
  );
}
function apply(ctx) {
  const client = {
    async call(endpoint, payload) {
      const result = await ctx.connection.rpc.call(PRESETS_CHANNEL, `${PRESETS_ENDPOINT_PREFIX}${endpoint}`, payload);
      if (!result.ok) throw new Error(result.error.message);
      return result.value;
    },
    async models() {
      const result = await requestCatalog(ctx);
      if (!result.ok) throw new Error(result.error.message);
      return result.value;
    }
  };
  const controller = new PresetsController(client);
  ctx.effect(() => {
    const style = document.createElement("style");
    style.dataset.plugin = "@aiwayds/dsh-subagent-registry";
    style.textContent = __PRESETS_CSS__;
    document.head.append(style);
    return () => {
      style.remove();
      controller.dispose();
    };
  }, "subagent-presets: style and controller");
  ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: PANEL_ID,
    inject: () => ({ controller })
  }, PresetsPage));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id: PANEL_ID,
    label: PANEL_LABEL,
    order: 50
  }, SubagentIcon));
}

return module.exports;}});

(() => {
const render = (() => {
const { resolveComponent: _resolveComponent, createVNode: _createVNode, openBlock: _openBlock, createBlock: _createBlock, createCommentVNode: _createCommentVNode, createElementVNode: _createElementVNode, createTextVNode: _createTextVNode, withCtx: _withCtx, renderList: _renderList, Fragment: _Fragment, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, resolveDirective: _resolveDirective, withDirectives: _withDirectives, withModifiers: _withModifiers, withKeys: _withKeys, normalizeStyle: _normalizeStyle } = Vue

return function render(_ctx, _cache) {
  const _component_q_toggle = _resolveComponent("q-toggle")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_select = _resolveComponent("q-select")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_item_label = _resolveComponent("q-item-label")
  const _component_q_item_section = _resolveComponent("q-item-section")
  const _component_q_item = _resolveComponent("q-item")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_expansion_item = _resolveComponent("q-expansion-item")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _component_center = _resolveComponent("center")
  const _component_q_badge = _resolveComponent("q-badge")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_qrcode_vue = _resolveComponent("qrcode-vue")
  const _component_q_responsive = _resolveComponent("q-responsive")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock(_Fragment, null, [
    (_ctx.ready && !_ctx.isPublic)
      ? (_openBlock(), _createElementBlock("div", {
          key: 0,
          class: "owner"
        }, [
          _createElementVNode("div", { class: "row q-col-gutter-md" }, [
            _createElementVNode("div", { class: "col-12 col-md-7 q-gutter-y-md" }, [
              _createVNode(_component_q_card, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_card_section, null, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_toggle, {
                        modelValue: _ctx.coinflipSettings.enabled,
                        "onUpdate:modelValue": $event => ((_ctx.coinflipSettings.enabled) = $event),
                        label: "Enable Coinflip Games",
                        disable: _ctx.busy,
                        onClick: _ctx.saveCoinflipSettings
                      }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "disable", "onClick"]),
                      _createElementVNode("div", { class: "row" }, [
                        _createElementVNode("div", { class: "col" }, [
                          (_ctx.coinflipSettings.enabled)
                            ? (_openBlock(), _createBlock(_component_q_input, {
                                key: 0,
                                filled: "",
                                dense: "",
                                modelValue: _ctx.coinflipSettings.haircut,
                                "onUpdate:modelValue": $event => ((_ctx.coinflipSettings.haircut) = $event),
                                modelModifiers: { number: true },
                                type: "number",
                                label: "Haircut on coinflips (0-100%)"
                              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]))
                            : _createCommentVNode("v-if", true)
                        ]),
                        _createElementVNode("div", { class: "col" }, [
                          (_ctx.coinflipSettings.enabled)
                            ? (_openBlock(), _createBlock(_component_q_input, {
                                key: 0,
                                class: "q-ml-md",
                                filled: "",
                                dense: "",
                                modelValue: _ctx.coinflipSettings.max_players,
                                "onUpdate:modelValue": $event => ((_ctx.coinflipSettings.max_players) = $event),
                                modelModifiers: { number: true },
                                type: "number",
                                label: "Max players per game"
                              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]))
                            : _createCommentVNode("v-if", true)
                        ]),
                        _createElementVNode("div", { class: "col" }, [
                          (_ctx.coinflipSettings.enabled)
                            ? (_openBlock(), _createBlock(_component_q_input, {
                                key: 0,
                                class: "q-ml-md",
                                filled: "",
                                dense: "",
                                modelValue: _ctx.coinflipSettings.max_bet,
                                "onUpdate:modelValue": $event => ((_ctx.coinflipSettings.max_bet) = $event),
                                modelModifiers: { number: true },
                                type: "number",
                                label: "Max Bet Size (sats)"
                              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]))
                            : _createCommentVNode("v-if", true)
                        ])
                      ]),
                      _createElementVNode("div", { class: "row q-mt-lg" }, [
                        _createElementVNode("div", { class: "col" }, [
                          (_ctx.coinflipSettings.enabled)
                            ? (_openBlock(), _createBlock(_component_q_select, {
                                key: 0,
                                filled: "",
                                dense: "",
                                "emit-value": "",
                                "map-options": "",
                                modelValue: _ctx.coinflipSettings.wallet_id,
                                "onUpdate:modelValue": $event => ((_ctx.coinflipSettings.wallet_id) = $event),
                                options: _ctx.wallets,
                                label: "Wallet *"
                              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]))
                            : _createCommentVNode("v-if", true)
                        ])
                      ]),
                      (_ctx.coinflipSettings.enabled && !_ctx.coinflipSettings.id)
                        ? (_openBlock(), _createBlock(_component_q_btn, {
                            key: 0,
                            class: "q-mt-md",
                            disable: _ctx.busy,
                            onClick: _ctx.saveCoinflipSettings,
                            color: "primary"
                          }, {
                            default: _withCtx(() => [
                              _createTextVNode("Save Settings")
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["disable", "onClick"]))
                        : _createCommentVNode("v-if", true),
                      (_ctx.coinflipSettings.enabled && _ctx.coinflipSettings.id)
                        ? (_openBlock(), _createBlock(_component_q_btn, {
                            key: 1,
                            class: "q-mt-md",
                            disable: _ctx.busy,
                            onClick: _ctx.saveCoinflipSettings,
                            color: "primary"
                          }, {
                            default: _withCtx(() => [
                              _createTextVNode("Update Settings")
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["disable", "onClick"]))
                        : _createCommentVNode("v-if", true),
                      (_ctx.coinflipSettings.enabled && _ctx.coinflipSettings.id)
                        ? (_openBlock(), _createBlock(_component_q_btn, {
                            key: 2,
                            class: "q-mt-md q-ml-md",
                            onClick: $event => (_ctx.formDialogCoinflip.show = true),
                            color: "primary"
                          }, {
                            default: _withCtx(() => [
                              _createTextVNode("Create coinflip game")
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true),
                      (_ctx.link)
                        ? (_openBlock(), _createBlock(_component_q_input, {
                            key: 3,
                            modelValue: _ctx.link,
                            "onUpdate:modelValue": $event => ((_ctx.link) = $event),
                            label: "Coinflip link",
                            readonly: "",
                            onClick: $event => (_ctx.copy(_ctx.link))
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onClick"]))
                        : _createCommentVNode("v-if", true)
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }),
              (_ctx.payouts.length)
                ? (_openBlock(), _createBlock(_component_q_card, { key: 0 }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_expansion_item, {
                        label: "Payouts",
                        icon: "payments"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_list, { separator: "" }, {
                            default: _withCtx(() => [
                              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.payouts, (p) => {
                                return (_openBlock(), _createBlock(_component_q_item, {
                                  key: p.id
                                }, {
                                  default: _withCtx(() => [
                                    _createVNode(_component_q_item_section, null, {
                                      default: _withCtx(() => [
                                        _createVNode(_component_q_item_label, null, {
                                          default: _withCtx(() => [
                                            _createTextVNode(_toDisplayString(p.address) + " · " + _toDisplayString(p.amount) + " sats · " + _toDisplayString(p.stage), 1 /* TEXT */)
                                          ]),
                                          _: 2 /* DYNAMIC */
                                        }, 1024 /* DYNAMIC_SLOTS */),
                                        _createVNode(_component_q_item_label, {
                                          caption: "",
                                          class: "wrap"
                                        }, {
                                          default: _withCtx(() => [
                                            _createTextVNode(_toDisplayString(p.id) + " " + _toDisplayString(p.hash), 1 /* TEXT */)
                                          ]),
                                          _: 2 /* DYNAMIC */
                                        }, 1024 /* DYNAMIC_SLOTS */)
                                      ]),
                                      _: 2 /* DYNAMIC */
                                    }, 1024 /* DYNAMIC_SLOTS */),
                                    (p.stage !== 'paid')
                                      ? (_openBlock(), _createBlock(_component_q_item_section, {
                                          key: 0,
                                          side: ""
                                        }, {
                                          default: _withCtx(() => [
                                            _createVNode(_component_q_btn, {
                                              flat: "",
                                              label: p.hash?'Refresh':'Resume',
                                              onClick: $event => (_ctx.refresh(p))
                                            }, null, 8 /* PROPS */, ["label", "onClick"])
                                          ]),
                                          _: 2 /* DYNAMIC */
                                        }, 1024 /* DYNAMIC_SLOTS */))
                                      : _createCommentVNode("v-if", true)
                                  ]),
                                  _: 2 /* DYNAMIC */
                                }, 1024 /* DYNAMIC_SLOTS */))
                              }), 128 /* KEYED_FRAGMENT */))
                            ]),
                            _: 1 /* STABLE */
                          }),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            disable: _ctx.offset === 0,
                            label: "Previous",
                            onClick: $event => (_ctx.load(_ctx.offset-20))
                          }, null, 8 /* PROPS */, ["disable", "onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            disable: _ctx.payouts.length < 20,
                            label: "Next",
                            onClick: $event => (_ctx.load(_ctx.offset+20))
                          }, null, 8 /* PROPS */, ["disable", "onClick"])
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }))
                : _createCommentVNode("v-if", true)
            ]),
            _createElementVNode("div", { class: "col-12 col-md-5 q-gutter-y-md" }, [
              _createVNode(_component_q_card, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_card_section, null, {
                    default: _withCtx(() => [
                      _createElementVNode("h6", { class: "text-subtitle1 q-my-none" }, " LNbits Coinflip extension ")
                    ]),
                    _: 1 /* STABLE */
                  }),
                  _createVNode(_component_q_card_section, { class: "q-pa-none" }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_separator),
                      _createVNode(_component_q_list, null, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_expansion_item, {
                            group: "extras",
                            icon: "swap_vertical_circle",
                            label: "API info",
                            "content-inset-level": 0.5
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_btn, {
                                flat: "",
                                label: "Swagger API",
                                onClick: _ctx.openDocs
                              }, null, 8 /* PROPS */, ["onClick"])
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _createVNode(_component_q_dialog, {
              modelValue: _ctx.formDialogCoinflip.show,
              "onUpdate:modelValue": $event => ((_ctx.formDialogCoinflip.show) = $event),
              position: "top",
              onHide: _ctx.closeFormDialog
            }, {
              default: _withCtx(() => [
                _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
                  default: _withCtx(() => [
                    _createElementVNode("div", { class: "q-gutter-md" }, [
                      _createVNode(_component_q_input, {
                        filled: "",
                        dense: "",
                        modelValue: _ctx.formDialogCoinflip.data.title,
                        "onUpdate:modelValue": $event => ((_ctx.formDialogCoinflip.data.title) = $event),
                        modelModifiers: { trim: true },
                        type: "text",
                        label: "Title *"
                      }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                      _createElementVNode("div", { class: "row" }, [
                        _createElementVNode("div", { class: "col" }, [
                          _createVNode(_component_q_input, {
                            class: "q-pr-xs",
                            filled: "",
                            dense: "",
                            modelValue: _ctx.formDialogCoinflip.data.number_of_players,
                            "onUpdate:modelValue": $event => ((_ctx.formDialogCoinflip.data.number_of_players) = $event),
                            modelModifiers: { number: true },
                            type: "number",
                            label: 'Number of players (max ' + _ctx.coinflipSettings.max_players + ')'
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "label"])
                        ]),
                        _createElementVNode("div", { class: "col" }, [
                          _createVNode(_component_q_input, {
                            class: "q-pl-xs",
                            filled: "",
                            dense: "",
                            modelValue: _ctx.formDialogCoinflip.data.buy_in,
                            "onUpdate:modelValue": $event => ((_ctx.formDialogCoinflip.data.buy_in) = $event),
                            modelModifiers: { number: true },
                            type: "number",
                            label: 'Buy in (max ' + _ctx.coinflipSettings.max_bet + 'sats)'
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "label"])
                        ])
                      ]),
                      _createElementVNode("div", null, [
                        _createVNode(_component_q_btn, {
                          unelevated: "",
                          color: "primary",
                          disable: !_ctx.formDialogCoinflip.data.title || _ctx.formDialogCoinflip.data.number_of_players > _ctx.coinflipSettings.max_players || _ctx.formDialogCoinflip.data.buy_in > _ctx.coinflipSettings.max_bet,
                          type: "button",
                          onClick: _ctx.createGame,
                          loading: _ctx.busy
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode("Create coinflip")
                          ]),
                          _: 1 /* STABLE */
                        }, 8 /* PROPS */, ["disable", "onClick", "loading"]),
                        _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                          flat: "",
                          color: "grey",
                          class: "q-ml-auto"
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode("Cancel")
                          ]),
                          _: 1 /* STABLE */
                        })), [
                          [_directive_close_popup]
                        ])
                      ])
                    ])
                  ]),
                  _: 1 /* STABLE */
                })
              ]),
              _: 1 /* STABLE */
            }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onHide"])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    (_ctx.ready && _ctx.isPublic)
      ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
          _createVNode(_component_q_card, {
            class: "fixed-center q-pa-xl game",
            style: _normalizeStyle({ width: _ctx.$q.screen.lt.sm ? '100%' : '600px' })
          }, {
            default: _withCtx(() => [
              (_ctx.activeGame && !_ctx.gameComplete)
                ? (_openBlock(), _createBlock(_component_q_card_section, {
                    key: 0,
                    class: "q-pa-none"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_center, null, {
                        default: _withCtx(() => [
                          _createElementVNode("h3", { class: "q-my-none q-mb-xl" }, [
                            _createElementVNode("span", {
                              textContent: _toDisplayString(_ctx.coinflip.name)
                            }, null, 8 /* PROPS */, ["textContent"])
                          ])
                        ]),
                        _: 1 /* STABLE */
                      }),
                      _createElementVNode("div", { class: "row justify-center q-gutter-md" }, [
                        _createElementVNode("div", { class: "col-auto" }, [
                          _createVNode(_component_q_badge, {
                            outline: "",
                            size: "xl",
                            color: "secondary"
                          }, {
                            default: _withCtx(() => [
                              _createElementVNode("div", { class: "text-subtitle1" }, [
                                _createTextVNode(" No. of Players: "),
                                _createElementVNode("span", {
                                  textContent: _toDisplayString(_ctx.coinflip.number_of_players)
                                }, null, 8 /* PROPS */, ["textContent"])
                              ])
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _createElementVNode("div", { class: "col-auto" }, [
                          _createVNode(_component_q_badge, {
                            outline: "",
                            size: "xl",
                            color: "secondary"
                          }, {
                            default: _withCtx(() => [
                              _createElementVNode("div", { class: "text-subtitle1" }, [
                                _createTextVNode(" Buy In: "),
                                _createElementVNode("span", {
                                  textContent: _toDisplayString(_ctx.coinflip.buy_in)
                                }, null, 8 /* PROPS */, ["textContent"]),
                                _createTextVNode(" sats ")
                              ])
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _createElementVNode("div", { class: "col-auto" }, [
                          _createVNode(_component_q_badge, {
                            outline: "",
                            size: "xl",
                            color: "secondary"
                          }, {
                            default: _withCtx(() => [
                              _createElementVNode("div", { class: "text-subtitle1" }, [
                                _createTextVNode(" Registration fee: "),
                                _createElementVNode("span", {
                                  textContent: _toDisplayString(_ctx.coinflipHaircut)
                                }, null, 8 /* PROPS */, ["textContent"]),
                                _createTextVNode(" % ")
                              ])
                            ]),
                            _: 1 /* STABLE */
                          })
                        ])
                      ]),
                      _createElementVNode("div", { class: "q-gutter-md" }, [
                        _createVNode(_component_q_input, {
                          label: "Your LNadress",
                          class: "q-mt-lg",
                          type: "text",
                          modelValue: _ctx.lnaddress,
                          "onUpdate:modelValue": $event => ((_ctx.lnaddress) = $event),
                          disable: _ctx.busy,
                          onKeydown: _withKeys(_withModifiers(_ctx.joinGame, ["prevent"]), ["enter"]),
                          required: ""
                        }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "disable", "onKeydown"]),
                        _createVNode(_component_q_btn, {
                          outline: "",
                          class: "q-mt-lg",
                          type: "button",
                          loading: _ctx.busy,
                          onClick: _ctx.joinGame
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode("Join Coinflip")
                          ]),
                          _: 1 /* STABLE */
                        }, 8 /* PROPS */, ["loading", "onClick"]),
                        _createVNode(_component_q_btn, {
                          class: "q-ml-lg q-mt-md",
                          unelevated: "",
                          dense: "",
                          size: "md",
                          icon: "link",
                          color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5',
                          onClick: _ctx.copyText
                        }, {
                          default: _withCtx(() => [
                            _createVNode(_component_q_tooltip, null, {
                              default: _withCtx(() => [
                                _createTextVNode("Copy coinflip link")
                              ]),
                              _: 1 /* STABLE */
                            })
                          ]),
                          _: 1 /* STABLE */
                        }, 8 /* PROPS */, ["color", "onClick"])
                      ])
                    ]),
                    _: 1 /* STABLE */
                  }))
                : _createCommentVNode("v-if", true),
              (_ctx.gameComplete)
                ? (_openBlock(), _createBlock(_component_q_card_section, {
                    key: 1,
                    class: "q-pa-none"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_center, null, {
                        default: _withCtx(() => [
                          _createElementVNode("h2", { class: "q-my-none" }, "Game Complete"),
                          _createElementVNode("h5", { class: "q-my-none" }, [
                            _createElementVNode("span", {
                              textContent: _toDisplayString(_ctx.coinflipWinner)
                            }, null, 8 /* PROPS */, ["textContent"]),
                            _createTextVNode(" won!")
                          ]),
                          _createVNode(_component_q_icon, {
                            color: "teal",
                            name: "check",
                            class: "check"
                          })
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }))
                : _createCommentVNode("v-if", true)
            ]),
            _: 1 /* STABLE */
          }, 8 /* PROPS */, ["style"]),
          _createVNode(_component_q_dialog, {
            modelValue: _ctx.qr.show,
            "onUpdate:modelValue": $event => ((_ctx.qr.show) = $event),
            position: "top"
          }, {
            default: _withCtx(() => [
              _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
                default: _withCtx(() => [
                  _createVNode(_component_q_responsive, {
                    ratio: 1,
                    class: "q-mx-xl q-mb-md"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_qrcode_vue, {
                        value: _ctx.qr.payment_request,
                        size: 360,
                        level: "M",
                        class: "rounded-borders"
                      }, null, 8 /* PROPS */, ["value"])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  _createElementVNode("div", { class: "text-h6 q-mb-md" }, "Pay this invoice to join the game"),
                  _createElementVNode("div", { class: "row q-mt-lg" }, [
                    _createVNode(_component_q_btn, {
                      outline: "",
                      color: "grey",
                      onClick: _ctx.copyInvoice
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode("Copy URL")
                      ]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["onClick"]),
                    _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                      flat: "",
                      color: "grey",
                      class: "q-ml-auto"
                    }, {
                      default: _withCtx(() => [
                        _createTextVNode("Close")
                      ]),
                      _: 1 /* STABLE */
                    })), [
                      [_directive_close_popup]
                    ])
                  ])
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
        ], 64 /* STABLE_FRAGMENT */))
      : _createCommentVNode("v-if", true)
  ], 64 /* STABLE_FRAGMENT */))
}
})()
const {call, connect, request, followTheme} = window.cointossBridge
const notify = (message, level = 'positive') =>
  request({action: 'ui.notify', level, message})
const report = error => notify(error.message || 'Request failed.', 'negative')
const gameForm = () => ({
  show: false,
  data: {title: '', number_of_players: 2, buy_in: 1000}
})
const app = Vue.createApp({
  render,
  data: () => ({
    ready: false,
    isPublic: false,
    busy: false,
    wallets: [],
    coinflipSettings: {},
    formDialogCoinflip: gameForm(),
    link: '',
    activeGame: false,
    gameComplete: false,
    coinflip: {},
    coinflipHaircut: 0,
    gameId: '',
    settingsId: '',
    coinflipWinner: '',
    lnaddress: '',
    qr: {show: false},
    timer: null,
    checking: false,
    statusError: false,
    payouts: [],
    offset: 0
  }),
  async mounted() {
    try {
      await followTheme()
      const ctx = await request({action: 'context'})
      this.isPublic = ctx.public
      if (ctx.public) {
        this.gameId = ctx.routeParams.game
        this.settingsId = ctx.routeParams.settings
        this.link =
          location.origin +
          '/ext/cointoss/' +
          this.settingsId +
          '/' +
          this.gameId
        await this.getGame()
        const port = await connect()
        port.addEventListener('message', ({data}) => {
          if (
            data.type === 'lnbits-extension:event' &&
            data.event === 'payment.settled' &&
            data.paymentHash === this.qr.payment_hash
          )
            this.check()
        })
        this.timer = setInterval(() => this.check(), 3000)
      } else await this.load(0)
      this.ready = true
    } catch (error) {
      report(error)
    }
  },
  beforeUnmount() {
    clearInterval(this.timer)
  },
  methods: {
    async load(offset) {
      const res = await call('/settings?offset=' + offset)
      this.wallets = res.wallets
      this.coinflipSettings = res.settings || {
        enabled: false,
        id: '',
        max_players: 5,
        max_bet: 100,
        haircut: 0,
        wallet_id: res.wallets[0]?.value
      }
      if (!res.payouts.length && offset > 0) return
      this.payouts = res.payouts
      this.offset = offset
    },
    async refresh(p) {
      try {
        const result = await call('/reconcile', 'POST', {id: p.id})
        if (result.resume)
          await call('/games/' + result.game + '/status', 'POST', result.resume)
        await this.load(this.offset)
      } catch (error) {
        report(error)
      }
    },
    async saveCoinflipSettings() {
      if (this.busy) return
      this.busy = true
      try {
        const s = this.coinflipSettings
        if (s.enabled) {
          const permission = await request({
            action: 'permissions.request_background_payment',
            grant: {
              walletId: s.wallet_id,
              maxAmount: s.max_players * s.max_bet,
              destinationPolicy: 'external_allowed'
            }
          })
          if (!permission.approved)
            throw new Error(
              'Approve the wallet grant before enabling paid games.'
            )
        }
        this.coinflipSettings = await call(
          '/settings',
          s.id ? 'PUT' : 'POST',
          s
        )
        await notify('Coinflip settings saved!')
      } catch (error) {
        await this.load(0)
        report(error)
      } finally {
        this.busy = false
      }
    },
    closeFormDialog() {
      this.formDialogCoinflip = gameForm()
    },
    openDocs() {
      request({
        action: 'navigation.open_new_tab',
        url: location.origin + '/docs#/cointoss'
      }).catch(report)
    },
    async createGame() {
      if (this.busy) return
      this.busy = true
      try {
        const s = this.coinflipSettings
        const data = this.formDialogCoinflip.data
        const game = await call('/games', 'POST', {
          name: data.title,
          settings_id: s.id,
          number_of_players: data.number_of_players,
          buy_in: data.buy_in
        })
        this.link = location.origin + '/ext/cointoss/' + s.id + '/' + game.id
        this.closeFormDialog()
        await request({action: 'navigation.open_new_tab', url: this.link})
      } catch (error) {
        report(error)
      } finally {
        this.busy = false
      }
    },
    async getGame() {
      const ticket = this.qr
      const game = await call(
        '/games/' + this.gameId + '?settings_id=' + this.settingsId
      )
      if (ticket !== this.qr) return
      this.coinflip = game
      this.coinflipHaircut = game.haircut
      this.activeGame = true
      this.gameComplete = game.completed
      this.coinflipWinner = game.winner
    },
    async joinGame() {
      if (this.busy || this.gameComplete) return
      const address = this.lnaddress.trim().toLowerCase()
      if (this.qr.receipt && !this.qr.paid && this.qr.address === address) {
        this.qr.show = true
        return
      }
      this.busy = true
      try {
        const invoice = await call('/games/' + this.gameId + '/join', 'POST', {
          ln_address: address,
          settings_id: this.settingsId
        })
        this.qr = {...invoice, address, show: true}
        this.statusError = false
        await request({
          action: 'payment.subscribe',
          subscriptionId: 'entry',
          paymentHash: invoice.payment_hash
        })
      } catch (error) {
        report(error)
      } finally {
        this.busy = false
      }
    },
    async check() {
      if (this.checking || this.gameComplete) return
      this.checking = true
      const ticket = this.qr
      try {
        if (!ticket.receipt) {
          await this.getGame()
          this.statusError = false
          return
        }
        const res = await call('/games/' + this.gameId + '/status', 'POST', {
          payment_hash: ticket.payment_hash,
          receipt: ticket.receipt,
          settings_id: this.settingsId
        })
        // A new entry may have replaced this invoice while the host was busy.
        if (ticket !== this.qr) return
        this.statusError = false
        if (res.status === 'pending') return
        ticket.show = false
        if (res.status === 'failed') {
          this.qr = {show: false}
          await notify(
            'Invoice failed. Join again for a new invoice.',
            'negative'
          )
          return
        }
        if (res.status === 'paid') {
          if (!ticket.paid) {
            ticket.paid = true
            await notify('Invoice Paid! Waiting for more players...')
          }
          return
        }
        this.coinflipWinner = res.winner
        this.gameComplete = res.status !== 'refund'
        if (res.status === 'refund') await this.getGame()
        clearInterval(this.timer)
        const won = res.status === 'won'
        if (won) celebrate()
        if (won || res.status === 'refund') {
          const title = won
            ? 'You flipping won the coinflip!'
            : 'Game was already full. Refund minus registration fee.'
          await notify(
            title + ' Payment status: ' + res.payment,
            res.payment === 'paid' ? 'positive' : 'warning'
          )
        } else await notify('You lost! Good luck next time!', 'negative')
      } catch (error) {
        if (ticket === this.qr && !this.statusError) {
          this.statusError = true
          report(error)
        }
      } finally {
        this.checking = false
      }
    },
    copyText() {
      return this.copy(this.link)
    },
    copyInvoice() {
      return this.copy(this.qr.payment_request)
    },
    async copy(value) {
      try {
        await Quasar.copyToClipboard(value)
        await notify('Copied to clipboard!')
      } catch {
        Quasar.Dialog.create({
          title: 'Copy',
          prompt: {model: value, type: 'textarea'}
        })
      }
    }
  }
})
app.use(Quasar)
app.component('qrcode-vue', QrcodeVue.default)
app.mount('#app')

function celebrate() {
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'
  canvas.width = innerWidth
  canvas.height = innerHeight
  document.body.append(canvas)
  const ctx = canvas.getContext('2d')
  const start = performance.now()
  const pieces = Array.from({length: 110}, () => ({
    x: innerWidth * (Math.random() < 0.5 ? 0.15 : 0.85),
    y: Math.random() * innerHeight * 0.6,
    delay: Math.random() * 2,
    dx: Math.random() * 380 - 190,
    dy: -Math.random() * 180,
    color: 'hsl(' + Math.floor(Math.random() * 360) + ' 85% 55%)'
  }))
  function frame(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (const p of pieces) {
      const t = (now - start) / 1000 - p.delay
      if (t < 0) continue
      ctx.fillStyle = p.color
      ctx.fillRect(
        p.x + p.dx * t,
        p.y + p.dy * t + 260 * t * t,
        6,
        9 * Math.cos(t * 10)
      )
    }
    if (now - start < 3000) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}

})()

<div class="owner" v-if="ready && !isPublic">
<div class="row q-col-gutter-md">
  <div class="col-12 col-md-7 q-gutter-y-md">
    <q-card>
      <q-card-section>
        <q-toggle
          v-model="coinflipSettings.enabled"
          label="Enable Coinflip Games"
          :disable="busy" @click="saveCoinflipSettings"
        ></q-toggle>
        <div class="row">
          <div class="col">
            <q-input
              v-if="coinflipSettings.enabled"
              filled
              dense
              v-model.number="coinflipSettings.haircut"
              type="number"
              label="Haircut on coinflips (0-100%)"
            ></q-input>
          </div>
          <div class="col">
            <q-input
              class="q-ml-md"
              v-if="coinflipSettings.enabled"
              filled
              dense
              v-model.number="coinflipSettings.max_players"
              type="number"
              label="Max players per game"
            ></q-input>
          </div>
          <div class="col">
            <q-input
              class="q-ml-md"
              v-if="coinflipSettings.enabled"
              filled
              dense
              v-model.number="coinflipSettings.max_bet"
              type="number"
              label="Max Bet Size (sats)"
            ></q-input>
          </div>
        </div>
        <div class="row q-mt-lg">
          <div class="col">
            <q-select
              v-if="coinflipSettings.enabled"
              filled
              dense
              emit-value map-options
              v-model="coinflipSettings.wallet_id"
              :options="wallets"
              label="Wallet *"
            ></q-select>
          </div>
        </div>
        <q-btn
          class="q-mt-md"
          v-if="coinflipSettings.enabled && !coinflipSettings.id"
          :disable="busy" @click="saveCoinflipSettings"
          color="primary"
          >Save Settings</q-btn
        >
        <q-btn
          class="q-mt-md"
          v-if="coinflipSettings.enabled && coinflipSettings.id"
          :disable="busy" @click="saveCoinflipSettings"
          color="primary"
          >Update Settings</q-btn
        >
        <q-btn
          class="q-mt-md q-ml-md"
          v-if="coinflipSettings.enabled && coinflipSettings.id"
          @click="formDialogCoinflip.show = true"
          color="primary"
          >Create coinflip game</q-btn
        >
        <q-input v-if="link" v-model="link" label="Coinflip link" readonly @click="copy(link)"/>
      </q-card-section>
    </q-card>
    <q-card v-if="payouts.length">
      <q-expansion-item label="Payouts" icon="payments">
        <q-list separator>
          <q-item v-for="p in payouts" :key="p.id">
            <q-item-section>
              <q-item-label>{{ p.address }} · {{ p.amount }} sats · {{ p.stage }}</q-item-label>
              <q-item-label caption class="wrap">{{ p.id }} {{ p.hash }}</q-item-label>
            </q-item-section>
            <q-item-section side v-if="p.stage !== 'paid'">
              <q-btn flat :label="p.hash?'Refresh':'Resume'" @click="refresh(p)" />
            </q-item-section>
          </q-item>
        </q-list>
        <q-btn flat :disable="offset === 0" label="Previous" @click="load(offset-20)" />
        <q-btn flat :disable="payouts.length < 20" label="Next" @click="load(offset+20)" />
      </q-expansion-item>
    </q-card>
  </div>

  <div class="col-12 col-md-5 q-gutter-y-md">
    <q-card>
      <q-card-section>
        <h6 class="text-subtitle1 q-my-none">
          LNbits Coinflip extension
        </h6>
      </q-card-section>
      <q-card-section class="q-pa-none">
        <q-separator></q-separator>
        <q-list> <q-expansion-item
  group="extras"
  icon="swap_vertical_circle"
  label="API info"
  :content-inset-level="0.5"
>
  <q-btn flat label="Swagger API" @click="openDocs"></q-btn>
</q-expansion-item>
 </q-list>
      </q-card-section>
    </q-card>
  </div>

  <q-dialog
    v-model="formDialogCoinflip.show"
    position="top"
    @hide="closeFormDialog"
  >
    <q-card class="q-pa-lg q-pt-xl lnbits__dialog-card">
      <div class="q-gutter-md">
        <q-input
          filled
          dense
          v-model.trim="formDialogCoinflip.data.title"
          type="text"
          label="Title *"
        ></q-input>

        <div class="row">
          <div class="col">
            <q-input
              class="q-pr-xs"
              filled
              dense
              v-model.number="formDialogCoinflip.data.number_of_players"
              type="number"
              :label="'Number of players (max ' + coinflipSettings.max_players + ')'"
            ></q-input>
          </div>
          <div class="col">
            <q-input
              class="q-pl-xs"
              filled
              dense
              v-model.number="formDialogCoinflip.data.buy_in"
              type="number"
              :label="'Buy in (max ' + coinflipSettings.max_bet + 'sats)'"
            ></q-input>
          </div>
        </div>
        <div>
          <q-btn
            unelevated
            color="primary"
            :disable="!formDialogCoinflip.data.title || formDialogCoinflip.data.number_of_players > coinflipSettings.max_players || formDialogCoinflip.data.buy_in > coinflipSettings.max_bet"
            type="button" @click="createGame" :loading="busy"
            >Create coinflip</q-btn
          >
          <q-btn v-close-popup flat color="grey" class="q-ml-auto"
            >Cancel</q-btn
          >
        </div>
      </div>
    </q-card>
  </q-dialog>
</div>
</div>
<template v-if="ready && isPublic">
<q-card
  class="fixed-center q-pa-xl game"
  :style="{ width: $q.screen.lt.sm ? '100%' : '600px' }"
>
  <q-card-section class="q-pa-none" v-if="activeGame && !gameComplete">
    <center>
      <h3 class="q-my-none q-mb-xl">
        <span v-text="coinflip.name"></span>
      </h3>
    </center>
    <div class="row justify-center q-gutter-md">
      <div class="col-auto">
        <q-badge outline size="xl" color="secondary">
          <div class="text-subtitle1">
            No. of Players:
            <span v-text="coinflip.number_of_players"></span>
          </div>
        </q-badge>
      </div>
      <div class="col-auto">
        <q-badge outline size="xl" color="secondary">
          <div class="text-subtitle1">
            Buy In: <span v-text="coinflip.buy_in"></span> sats
          </div>
        </q-badge>
      </div>
      <div class="col-auto">
        <q-badge outline size="xl" color="secondary">
          <div class="text-subtitle1">
            Registration fee:
            <span v-text="coinflipHaircut"></span> %
          </div>
        </q-badge>
      </div>
    </div>

    <div class="q-gutter-md">
      <q-input
        label="Your LNadress"
        class="q-mt-lg"
        type="text"
        v-model="lnaddress" :disable="busy" @keydown.enter.prevent="joinGame"
        required
      ></q-input>
      <q-btn outline class="q-mt-lg" type="button" :loading="busy" @click="joinGame">Join Coinflip</q-btn>
      <q-btn
        class="q-ml-lg q-mt-md"
        unelevated
        dense
        size="md"
        icon="link"
        :color="($q.dark.isActive) ? 'grey-7' : 'grey-5'"
        @click="copyText"
        ><q-tooltip>Copy coinflip link</q-tooltip></q-btn
      >
    </div>
  </q-card-section>

  <q-card-section v-if="gameComplete" class="q-pa-none">
    <center>
      <h2 class="q-my-none">Game Complete</h2>
      <h5 class="q-my-none"><span v-text="coinflipWinner"></span> won!</h5>
      <q-icon color="teal" name="check" class="check"></q-icon>
    </center>
  </q-card-section>
</q-card>

<q-dialog v-model="qr.show" position="top">
  <q-card class="q-pa-lg q-pt-xl lnbits__dialog-card">
    <q-responsive :ratio="1" class="q-mx-xl q-mb-md">
      <qrcode-vue
        :value="qr.payment_request"
        :size="360" level="M"
        class="rounded-borders"
      ></qrcode-vue>
    </q-responsive>
    <div class="text-h6 q-mb-md">Pay this invoice to join the game</div>
    <div class="row q-mt-lg">
      <q-btn outline color="grey" @click="copyInvoice">Copy URL</q-btn>
      <q-btn v-close-popup flat color="grey" class="q-ml-auto">Close</q-btn>
    </div>
  </q-card>
</q-dialog>
</template>

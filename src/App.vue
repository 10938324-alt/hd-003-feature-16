<template>
  <main class="app-shell">
    <header class="app-header">
      <div>
        <p class="eyebrow">纯前端 · Vue 3 · localStorage</p>
        <h1>宠物搭子拼养平台</h1>
        <p>发布短期出差、节假日托管、日常遛狗等需求，筛选合适搭子并完成双向评价。</p>
      </div>
      <button class="ghost-button" type="button" @click="resetDemoData">重置演示数据</button>
    </header>

    <section class="stats-strip">
      <div>
        <span>{{ state.requests.length }}</span>
        <p>拼养需求</p>
      </div>
      <div>
        <span>{{ state.sitters.length }}</span>
        <p>注册搭子</p>
      </div>
      <div>
        <span>{{ completedOrders }}</span>
        <p>累计接单</p>
      </div>
      <div>
        <span>{{ platformPositiveRate }}%</span>
        <p>平台好评率</p>
      </div>
    </section>

    <TrendPanel :trend-data="trendData" />

    <section class="two-column">
      <RequestForm @create="addRequest" />
      <SitterForm @create="addSitter" />
    </section>

    <section class="workbench">
      <div class="left-rail">
        <SitterFilters :filters="filters" @update="filters = $event" @reset="resetFilters" />
        <SitterList :sitters="filteredSitters" :selected-id="selectedSitterId" @select="selectedSitterId = $event" />
        <RequestList :requests="state.requests" :sitters="state.sitters" />
      </div>

      <div class="right-rail">
        <SitterDetail
          :sitter="selectedSitter"
          :requests="state.requests"
          @assign="assignSelectedSitter"
          @owner-review="submitOwnerReview"
          @counter-review="submitCounterReview"
        />
        <Leaderboard :sitters="state.sitters" />
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import Leaderboard from './components/Leaderboard.vue';
import RequestForm from './components/RequestForm.vue';
import RequestList from './components/RequestList.vue';
import SitterDetail from './components/SitterDetail.vue';
import SitterFilters from './components/SitterFilters.vue';
import SitterForm from './components/SitterForm.vue';
import SitterList from './components/SitterList.vue';
import TrendPanel from './components/TrendPanel.vue';
import {
  addOwnerCounterReview,
  addOwnerReview,
  calculateTrendData,
  filterSitters,
  positiveRate,
  selectSitterForRequest,
} from './services/petShareService';
import { getResetTimestamp, loadState, resetState, saveState } from './services/storage';

const state = reactive(loadState());
const selectedSitterId = ref(state.sitters[0]?.id ?? '');
const filters = ref({
  petType: '',
  area: '',
  service: '',
});

const selectedSitter = computed(() => state.sitters.find((sitter) => sitter.id === selectedSitterId.value) ?? null);
const filteredSitters = computed(() => filterSitters(state.sitters, filters.value));
const completedOrders = computed(() => state.sitters.reduce((sum, sitter) => sum + sitter.orderCount, 0));
const platformPositiveRate = computed(() => {
  const reviews = state.sitters.flatMap((sitter) => sitter.ownerReviews);
  return positiveRate(reviews);
});
const trendData = computed(() => calculateTrendData(state, getResetTimestamp()));

watch(
  state,
  () => {
    saveState(state);
  },
  { deep: true },
);

function addRequest(request) {
  state.requests.unshift(request);
}

function addSitter(sitter) {
  state.sitters.unshift(sitter);
  selectedSitterId.value = sitter.id;
}

function assignSelectedSitter(requestId) {
  if (!selectedSitterId.value) {
    return;
  }

  state.requests = selectSitterForRequest(state.requests, requestId, selectedSitterId.value);
}

function submitOwnerReview(review) {
  if (!selectedSitterId.value) {
    return;
  }

  state.sitters = addOwnerReview(state.sitters, selectedSitterId.value, review);
}

function submitCounterReview(review) {
  if (!selectedSitterId.value) {
    return;
  }

  state.sitters = addOwnerCounterReview(state.sitters, selectedSitterId.value, review);
}

function resetFilters() {
  filters.value = {
    petType: '',
    area: '',
    service: '',
  };
}

function resetDemoData() {
  Object.assign(state, resetState());
  selectedSitterId.value = state.sitters[0]?.id ?? '';
  resetFilters();
}
</script>

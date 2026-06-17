<template>
  <section class="trend-panel">
    <div class="panel-heading">
      <h2>近七日运营趋势</h2>
      <span class="count-badge">每日统计</span>
    </div>
    <div class="trend-grid">
      <div class="trend-card">
        <div class="trend-meta">
          <span class="trend-label">新增需求数</span>
          <span class="trend-total">{{ totals.newRequests }}</span>
        </div>
        <div class="trend-chart" :style="getChartStyle('newRequests')">
          <div
            v-for="(item, index) in trendData"
            :key="'nr-' + index"
            class="bar-wrapper"
          >
            <div
              class="bar bar-requests"
              :style="{ height: getBarHeight(item.newRequests, 'newRequests') }"
            >
              <span class="bar-value">{{ item.newRequests }}</span>
            </div>
            <span class="bar-label">{{ formatDate(item.date) }}</span>
          </div>
        </div>
      </div>

      <div class="trend-card">
        <div class="trend-meta">
          <span class="trend-label">新增搭子数</span>
          <span class="trend-total">{{ totals.newSitters }}</span>
        </div>
        <div class="trend-chart" :style="getChartStyle('newSitters')">
          <div
            v-for="(item, index) in trendData"
            :key="'ns-' + index"
            class="bar-wrapper"
          >
            <div
              class="bar bar-sitters"
              :style="{ height: getBarHeight(item.newSitters, 'newSitters') }"
            >
              <span class="bar-value">{{ item.newSitters }}</span>
            </div>
            <span class="bar-label">{{ formatDate(item.date) }}</span>
          </div>
        </div>
      </div>

      <div class="trend-card">
        <div class="trend-meta">
          <span class="trend-label">完成订单数</span>
          <span class="trend-total">{{ totals.completedOrders }}</span>
        </div>
        <div class="trend-chart" :style="getChartStyle('completedOrders')">
          <div
            v-for="(item, index) in trendData"
            :key="'co-' + index"
            class="bar-wrapper"
          >
            <div
              class="bar bar-orders"
              :style="{ height: getBarHeight(item.completedOrders, 'completedOrders') }"
            >
              <span class="bar-value">{{ item.completedOrders }}</span>
            </div>
            <span class="bar-label">{{ formatDate(item.date) }}</span>
          </div>
        </div>
      </div>

      <div class="trend-card">
        <div class="trend-meta">
          <span class="trend-label">评价提交数</span>
          <span class="trend-total">{{ totals.reviewSubmissions }}</span>
        </div>
        <div class="trend-chart" :style="getChartStyle('reviewSubmissions')">
          <div
            v-for="(item, index) in trendData"
            :key="'rs-' + index"
            class="bar-wrapper"
          >
            <div
              class="bar bar-reviews"
              :style="{ height: getBarHeight(item.reviewSubmissions, 'reviewSubmissions') }"
            >
              <span class="bar-value">{{ item.reviewSubmissions }}</span>
            </div>
            <span class="bar-label">{{ formatDate(item.date) }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  trendData: {
    type: Array,
    required: true,
  },
});

const totals = computed(() => ({
  newRequests: props.trendData.reduce((sum, d) => sum + d.newRequests, 0),
  newSitters: props.trendData.reduce((sum, d) => sum + d.newSitters, 0),
  completedOrders: props.trendData.reduce((sum, d) => sum + d.completedOrders, 0),
  reviewSubmissions: props.trendData.reduce((sum, d) => sum + d.reviewSubmissions, 0),
}));

const maxValues = computed(() => ({
  newRequests: Math.max(1, ...props.trendData.map((d) => d.newRequests)),
  newSitters: Math.max(1, ...props.trendData.map((d) => d.newSitters)),
  completedOrders: Math.max(1, ...props.trendData.map((d) => d.completedOrders)),
  reviewSubmissions: Math.max(1, ...props.trendData.map((d) => d.reviewSubmissions)),
}));

function getBarHeight(value, field) {
  const max = maxValues.value[field];
  const percentage = (value / max) * 100;
  return `${Math.max(percentage, value > 0 ? 8 : 4)}%`;
}

function getChartStyle(field) {
  const max = maxValues.value[field];
  return { '--bar-max': max };
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}/${day}`;
}
</script>

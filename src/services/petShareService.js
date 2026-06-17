const today = () => new Date().toISOString().slice(0, 10);

const createId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function createRequest(payload) {
  return {
    id: createId('request'),
    ownerName: payload.ownerName.trim(),
    contact: payload.contact.trim(),
    petType: payload.petType,
    breed: payload.breed.trim(),
    age: payload.age.trim(),
    gender: payload.gender,
    personality: payload.personality.trim(),
    schedule: payload.schedule.trim(),
    area: payload.area,
    address: payload.address.trim(),
    services: [...payload.services],
    status: '待匹配',
    selectedSitterId: '',
    createdAt: today(),
  };
}

export function createSitter(payload) {
  return {
    id: createId('sitter'),
    name: payload.name.trim(),
    phone: payload.phone.trim(),
    services: [...payload.services],
    areas: [...payload.areas],
    price: payload.price.trim(),
    free: Boolean(payload.free),
    bio: payload.bio.trim(),
    photo: payload.photo,
    createdAt: today(),
    orderCount: 0,
    ownerReviews: [],
    ownerCounterReviews: [],
  };
}

export function selectSitterForRequest(requests, requestId, sitterId) {
  return requests.map((request) =>
    request.id === requestId
      ? {
          ...request,
          selectedSitterId: sitterId,
          status: '已选定',
        }
      : request,
  );
}

export function addOwnerReview(sitters, sitterId, review) {
  return sitters.map((sitter) =>
    sitter.id === sitterId
      ? {
          ...sitter,
          orderCount: sitter.orderCount + 1,
          ownerReviews: [
            ...sitter.ownerReviews,
            {
              id: createId('review'),
              from: review.from.trim(),
              score: Number(review.score),
              text: review.text.trim(),
              date: today(),
            },
          ],
        }
      : sitter,
  );
}

export function addOwnerCounterReview(sitters, sitterId, review) {
  return sitters.map((sitter) =>
    sitter.id === sitterId
      ? {
          ...sitter,
          ownerCounterReviews: [
            ...sitter.ownerCounterReviews,
            {
              id: createId('counter'),
              owner: review.owner.trim(),
              score: Number(review.score),
              text: review.text.trim(),
              date: today(),
            },
          ],
        }
      : sitter,
  );
}

export function averageRating(reviews) {
  if (!reviews.length) {
    return 0;
  }

  const total = reviews.reduce((sum, review) => sum + Number(review.score), 0);
  return Number((total / reviews.length).toFixed(1));
}

export function positiveRate(reviews) {
  if (!reviews.length) {
    return 0;
  }

  const positiveCount = reviews.filter((review) => Number(review.score) >= 4).length;
  return Number(((positiveCount / reviews.length) * 100).toFixed(0));
}

export function sitterRankScore(sitter) {
  const rate = positiveRate(sitter.ownerReviews);
  return sitter.orderCount * 0.6 + rate * 0.4;
}

export function rankSitters(sitters) {
  return [...sitters].sort((left, right) => sitterRankScore(right) - sitterRankScore(left));
}

export function filterSitters(sitters, filters) {
  return sitters.filter((sitter) => {
    const matchesPet = !filters.petType || sitter.services.some((service) => serviceMatchesPet(service, filters.petType));
    const matchesArea = !filters.area || sitter.areas.includes(filters.area);
    const matchesService = !filters.service || sitter.services.includes(filters.service);

    return matchesPet && matchesArea && matchesService;
  });
}

function serviceMatchesPet(service, petType) {
  if (petType === '狗') {
    return true;
  }

  if (petType === '猫') {
    return service !== '只遛狗';
  }

  return service !== '只遛狗';
}

function getLastSevenDays() {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    days.push(date.toISOString().slice(0, 10));
  }
  return days;
}

function countByDate(items, dateField, resetAt) {
  const counts = {};
  for (const item of items) {
    const date = item[dateField];
    if (!date || date < resetAt) {
      continue;
    }
    counts[date] = (counts[date] ?? 0) + 1;
  }
  return counts;
}

export function calculateTrendData(state, resetAt) {
  const days = getLastSevenDays();
  const effectiveResetAt = resetAt ?? days[0];

  const requestCounts = countByDate(state.requests, 'createdAt', effectiveResetAt);
  const sitterCounts = countByDate(state.sitters, 'createdAt', effectiveResetAt);

  const allReviews = state.sitters.flatMap((sitter) => sitter.ownerReviews);
  const allCounterReviews = state.sitters.flatMap((sitter) => sitter.ownerCounterReviews);

  const orderCounts = countByDate(allReviews, 'date', effectiveResetAt);
  const reviewCounts = {};

  for (const review of allReviews) {
    const date = review.date;
    if (!date || date < effectiveResetAt) {
      continue;
    }
    reviewCounts[date] = (reviewCounts[date] ?? 0) + 1;
  }
  for (const review of allCounterReviews) {
    const date = review.date;
    if (!date || date < effectiveResetAt) {
      continue;
    }
    reviewCounts[date] = (reviewCounts[date] ?? 0) + 1;
  }

  return days.map((date) => ({
    date,
    newRequests: requestCounts[date] ?? 0,
    newSitters: sitterCounts[date] ?? 0,
    completedOrders: orderCounts[date] ?? 0,
    reviewSubmissions: reviewCounts[date] ?? 0,
  }));
}

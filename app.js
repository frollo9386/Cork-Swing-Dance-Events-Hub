    const SUPABASE_URL = 'https://wvojflpufhnszptjtxah.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_Lf5p0pvbYxvji_IkTLjcXg_elxdBvgU';
    const EVENTS_TABLE = 'events';
    const PAST_EVENTS_TABLE = 'past_events';
    const VENUES_TABLE = 'venues';

    const futureTableBody = document.querySelector('#future-table tbody');
    const listView = document.getElementById('list-view');
    const gridView = document.getElementById('grid-view');
    const eventGrid = document.getElementById('event-grid');
    const eventGridMessage = document.getElementById('event-grid-message');
    const filterSummary = document.getElementById('filter-summary');
    const clearFiltersButton = document.getElementById('clear-filters');
    const calendarView = document.getElementById('calendar-view');
    const listViewButton = document.getElementById('list-view-button');
    const gridViewButton = document.getElementById('grid-view-button');
    const calendarViewButton = document.getElementById('calendar-view-button');
    const calendarPreviousButton = document.getElementById('calendar-previous');
    const calendarNextButton = document.getElementById('calendar-next');
    const calendarMonthLabel = document.getElementById('calendar-month');
    const calendarGrid = document.getElementById('calendar-grid');
    const calendarAgenda = document.getElementById('calendar-agenda');
    const calendarMessage = document.getElementById('calendar-message');
    const detailsModal = document.getElementById('details-modal');
    const detailContent = document.getElementById('detail-content');
    const addToCalendarButton = document.getElementById('add-to-calendar');
    const closeDetailsButton = document.getElementById('close-details');
    const duplicateEventButton = document.getElementById('duplicate-event');
    const editEventButton = document.getElementById('edit-event');
    const cancelEventButton = document.getElementById('cancel-event');
    const openEditorButton = document.getElementById('open-editor');
    const aboutButton = document.getElementById('about-button');
    const aboutDialog = document.getElementById('about-dialog');
    const closeAboutButton = document.getElementById('close-about');
    const editorModal = document.getElementById('editor-modal');
    const closeEditorButton = document.getElementById('close-editor');
    const eventActionsMenu = document.getElementById('event-actions-menu');
    const eventActionsToggle = document.getElementById('event-actions-toggle');
    const locationDropdown = document.getElementById('location-dropdown');
    const currentLocationLabel = document.getElementById('current-location-label');
    const eventPeriodToggleButton = document.getElementById('event-period-toggle');
    const eventPeriodLabel = document.getElementById('event-period-label');
    const eventPeriodMenu = document.getElementById('event-period-menu');
    const editorForm = document.getElementById('editor-form');
    const editorTitle = editorModal.querySelector('.editor-header h2');
    const editorSubmitButton = editorForm.querySelector('button[type="submit"]');
    const editorDateInput = document.getElementById('event-date');
    const editorEndDateInput = document.getElementById('event-end-date');
    const editorStartHourInput = document.getElementById('event-start-hour');
    const editorStartMinuteInput = document.getElementById('event-start-minute');
    const editorEndHourInput = document.getElementById('event-end-hour');
    const editorEndMinuteInput = document.getElementById('event-end-minute');
    const multipleWeeklyEventsCheckbox = document.getElementById('multiple-weekly-events');
    const weeklyEventsCountSlider = document.getElementById('weekly-events-count');
    const weeklyEventsCountValue = document.getElementById('weekly-events-count-value');
    const venueSelect = document.getElementById('event-venue-id');
    const venueNameInput = document.getElementById('event-venue');
    const venueAddressInput = document.getElementById('event-address');
    const venueEircodeInput = document.getElementById('event-eircode');
    const venueCityInput = document.getElementById('event-city');
    const styleInputs = Array.from(document.querySelectorAll('input[name="styles"]'));
    const styleFilterButtons = document.querySelectorAll('.style-filter-button');
    const iconFilterButtons = document.querySelectorAll('.icon-filter-button');
    const newEventsFilterButton = document.getElementById('new-events-filter');
    const locationFilterInputs = Array.from(document.querySelectorAll('input[name="event-location"]'));
    const eventPeriodInputs = Array.from(document.querySelectorAll('input[name="event-period"]'));
    const selectedFilters = new Set();
    const selectedIconFilters = new Set();
    let selectedLocation = 'Cork';
    let selectedEventPeriod = 'upcoming';
    let selectedNewOnly = false;
    let selectedEventId = null;
    let editingEventId = null;
    let selectedStyleOrder = [];
    let cachedEvents = [];
    let cachedVenues = [];
    let tableRenderSequence = 0;
    const eventRows = new WeakMap();
    const eventCards = new WeakMap();
    const todayForCalendar = new Date();
    let calendarMonth = new Date(todayForCalendar.getFullYear(), todayForCalendar.getMonth(), 1);
    let calendarLoadError = '';
    let shouldSyncEndDateWithStart = true;
    const CANCEL_PASSWORD = 'Sw!ngT12';
    const ICON_NAME_BY_LABEL = {
      'Drop In': 'drop-in',
      Social: 'social',
      'Live Music': 'live-music',
      Practice: 'practice',
      Workshop: 'workshop',
      Festival: 'festival',
      'Progressive course': 'progressive',
      Progressive: 'progressive',
      Class: 'class',
      'Registration required': 'registration',
      Registration: 'registration',
      'Dance Friendly': 'friendly',
      Friendly: 'friendly',
    };
    const EVENT_CARD_ICON_GROUPS = [
      ['Social', 'Dance Friendly', 'Live Music'],
      ['Class', 'Workshop', 'Practice', 'Festival'],
      ['Drop In', 'Progressive course', 'Registration required'],
    ];

    const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    function isSupabaseConfigured() {
      return !SUPABASE_URL.includes('YOUR_PROJECT_ID') && !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');
    }

    function parseStoredDate(dateString) {
      const [day, month, year] = dateString.split('/').map(Number);
      return new Date(year, month - 1, day);
    }

    function formatDateDDMMYYYY(date) {
      return String(date.getDate()).padStart(2, '0') + '/' +
        String(date.getMonth() + 1).padStart(2, '0') + '/' +
        date.getFullYear();
    }

    function formatIsoDateToDDMMYYYY(isoDate) {
      if (!isoDate) return '';
      const [year, month, day] = String(isoDate).split('-').map(Number);
      if (!year || !month || !day) return '';
      return String(day).padStart(2, '0') + '/' + String(month).padStart(2, '0') + '/' + String(year);
    }

    function getTodayIsoDate() {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      return '' + year + '-' + month + '-' + day;
    }

    function rowToEvent(row) {
      const venueData = row.venue && typeof row.venue === 'object' && !Array.isArray(row.venue)
        ? row.venue
        : null;

      return {
        id: row.id,
        createdAt: row.created_at || null,
        title: row.title || '',
        styles: Array.isArray(row.styles) ? row.styles : [],
        icons: Array.isArray(row.icons) ? row.icons : [],
        date: formatIsoDateToDDMMYYYY(row.event_date),
        endDate: formatIsoDateToDDMMYYYY(row.end_date || row.event_date),
        time: row.time || '',
        venueId: row.venue_id || (venueData ? venueData.id : ''),
        venue: (venueData && venueData.name) || row.venue || '',
        address: (venueData && venueData.address) || row.address || '',
        eircode: (venueData && venueData.eircode) || row.eircode || '',
        city: (venueData && venueData.city) || row.city || '',
        price: row.price || '',
        description: row.description || '',
        organiser: row.organiser || '',
        additionalInfoLink: row.additional_info_link || '',
      };
    }

    async function getSavedVenues() {
      const { data, error } = await supabaseClient
        .from(VENUES_TABLE)
        .select('id, name, address, eircode, city')
        .order('city', { ascending: true })
        .order('name', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return Array.isArray(data) ? data : [];
    }

    function populateVenueOptions() {
      if (!venueSelect) return;

      const previousValue = venueSelect.value;
      venueSelect.innerHTML = '<option value="">Create or enter a new venue</option>';

      cachedVenues.forEach(venue => {
        const option = document.createElement('option');
        option.value = venue.id;
        option.textContent = venue.name + ' - ' + venue.city;
        venueSelect.appendChild(option);
      });

      if (previousValue && cachedVenues.some(venue => venue.id === previousValue)) {
        venueSelect.value = previousValue;
      }
    }

    function setVenueFieldsDisabled(isDisabled) {
      [venueNameInput, venueAddressInput, venueEircodeInput, venueCityInput].forEach(input => {
        input.disabled = isDisabled;
        input.required = !isDisabled;
      });
    }

    function updateVenueFieldsState() {
      const selectedVenueId = String(venueSelect.value || '').trim();
      if (!selectedVenueId) {
        setVenueFieldsDisabled(false);
        venueNameInput.value = '';
        venueAddressInput.value = '';
        venueEircodeInput.value = '';
        venueCityInput.value = '';
        return;
      }

      const selectedVenue = cachedVenues.find(venue => venue.id === selectedVenueId);
      setVenueFieldsDisabled(true);
      if (selectedVenue) {
        venueNameInput.value = selectedVenue.name || '';
        venueAddressInput.value = selectedVenue.address || '';
        venueEircodeInput.value = selectedVenue.eircode || '';
        venueCityInput.value = selectedVenue.city || '';
      }
    }

    async function resolveVenueId(formData) {
      const selectedVenueId = String(formData.get('venueId') || '').trim();
      if (selectedVenueId) return selectedVenueId;

      const name = String(formData.get('venue') || '').trim();
      const address = String(formData.get('address') || '').trim();
      const eircode = String(formData.get('eircode') || '').trim();
      const city = String(formData.get('city') || '').trim();

      const { data: existing, error: selectError } = await supabaseClient
        .from(VENUES_TABLE)
        .select('id, name, address, eircode, city')
        .ilike('name', name)
        .ilike('address', address)
        .ilike('eircode', eircode)
        .ilike('city', city)
        .limit(1);

      if (selectError) {
        throw new Error(selectError.message);
      }

      if (Array.isArray(existing) && existing.length > 0) {
        return existing[0].id;
      }

      const { data: createdVenue, error: insertError } = await supabaseClient
        .from(VENUES_TABLE)
        .insert({ name, address, eircode, city })
        .select('id, name, address, eircode, city')
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      cachedVenues.push(createdVenue);
      cachedVenues.sort((a, b) => {
        const cityCompare = String(a.city || '').localeCompare(String(b.city || ''), undefined, { sensitivity: 'base' });
        if (cityCompare !== 0) return cityCompare;
        return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
      });
      populateVenueOptions();

      return createdVenue.id;
    }

    async function getSavedEvents(period = selectedEventPeriod) {
      const isPastPeriod = period === 'past';
      const tableName = isPastPeriod ? PAST_EVENTS_TABLE : EVENTS_TABLE;
      const queryEvents = (includeVenueRelation, includeEndDateOverlap = true) => {
        let query = supabaseClient
          .from(tableName)
          .select(includeVenueRelation
            ? '*, venue:venues(id, name, address, eircode, city)'
            : '*');

        if (!isPastPeriod) {
          if (includeEndDateOverlap) {
            const today = getTodayIsoDate();
            query = query.or('event_date.gte.' + today + ',end_date.gte.' + today);
          } else {
            query = query.gte('event_date', getTodayIsoDate());
          }
        }

        return query.order('event_date', { ascending: !isPastPeriod });
      };

      let result = await queryEvents(true);
      if (result.error) {
        result = await queryEvents(false);
      }
      if (result.error && !isPastPeriod && isMissingEndDateColumnError(result.error)) {
        result = await queryEvents(false, false);
      }
      if (result.error) throw new Error(result.error.message);
      return (result.data || []).map(rowToEvent);
    }

    function isMissingEndDateColumnError(error) {
      return Boolean(error && /end_date/i.test(String(error.message || '')));
    }

    async function createEvent(rawDate, rawEndDate, eventData) {
      const payload = {
        title: eventData.title,
        styles: eventData.styles,
        icons: eventData.icons,
        event_date: rawDate,
        end_date: rawEndDate,
        time: eventData.time,
        venue_id: eventData.venueId,
        venue: eventData.venue,
        address: eventData.address,
        eircode: eventData.eircode,
        city: eventData.city,
        price: eventData.price,
        description: eventData.description,
        organiser: eventData.organiser,
        additional_info_link: eventData.additionalInfoLink || null,
      };

      const { error } = await supabaseClient.from(EVENTS_TABLE).insert(payload);
      if (!error) return;

      if (isMissingEndDateColumnError(error)) {
        const fallbackPayload = { ...payload };
        delete fallbackPayload.end_date;
        const fallback = await supabaseClient.from(EVENTS_TABLE).insert(fallbackPayload);
        if (!fallback.error) return;
        throw new Error(fallback.error.message);
      }

      throw new Error(error.message);
    }

    async function updateEvent(eventId, rawDate, rawEndDate, eventData) {
      const payload = {
        title: eventData.title,
        styles: eventData.styles,
        icons: eventData.icons,
        event_date: rawDate,
        end_date: rawEndDate,
        time: eventData.time,
        venue_id: eventData.venueId,
        venue: eventData.venue,
        address: eventData.address,
        eircode: eventData.eircode,
        city: eventData.city,
        price: eventData.price,
        description: eventData.description,
        organiser: eventData.organiser,
        additional_info_link: eventData.additionalInfoLink || null,
      };

      const { data, error } = await supabaseClient
        .from(EVENTS_TABLE)
        .update(payload)
        .eq('id', eventId)
        .select('id')
        .maybeSingle();
      if (!error) {
        if (!data || !data.id) {
          throw new Error('No event row was updated. Check update permissions (RLS) for the events table.');
        }
        return;
      }

      if (isMissingEndDateColumnError(error)) {
        const fallbackPayload = { ...payload };
        delete fallbackPayload.end_date;
        const fallback = await supabaseClient
          .from(EVENTS_TABLE)
          .update(fallbackPayload)
          .eq('id', eventId)
          .select('id')
          .maybeSingle();
        if (fallback.error) {
          throw new Error(fallback.error.message);
        }
        if (!fallback.data || !fallback.data.id) {
          throw new Error('No event row was updated. Check update permissions (RLS) for the events table.');
        }
        return;
      }

      throw new Error(error.message);
    }

    async function deleteEvent(eventId) {
      const { error } = await supabaseClient.from(EVENTS_TABLE).delete().eq('id', eventId);
      if (error) {
        throw new Error(error.message);
      }
    }

    function isFutureEvent(dateString) {
      const eventDate = parseStoredDate(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return eventDate >= today;
    }

    function isNewEvent(createdAt) {
      if (!createdAt) return false;
      const createdTime = Date.parse(createdAt);
      const now = Date.now();
      const sevenDaysInMilliseconds = 7 * 24 * 60 * 60 * 1000;
      return Number.isFinite(createdTime)
        && createdTime >= now - sevenDaysInMilliseconds
        && createdTime <= now;
    }

    function clearTables() {
      futureTableBody.innerHTML = '';
      eventGrid.replaceChildren();
      setGridViewMessage('');
    }

    function eventMatchesFilters(event) {
      const styleMatch = selectedFilters.size === 0
        || event.styles.some(style => selectedFilters.has(String(style).trim()));
      const iconMatch = selectedIconFilters.size === 0
        || event.icons.some(icon => selectedIconFilters.has(getIconName(icon)));
      const eventCity = String(event.city || '').trim().toLowerCase();
      const locationMatch = selectedLocation === 'Anywhere'
        || (selectedLocation === 'Cork' && eventCity === 'cork')
        || (selectedLocation === 'Not Cork' && eventCity !== 'cork');
      return styleMatch && iconMatch && locationMatch
        && (!selectedNewOnly || isNewEvent(event.createdAt));
    }

    function updateFilterSummary(visibleCount) {
      const activeFilterCount = selectedFilters.size + selectedIconFilters.size
        + Number(selectedNewOnly)
        + Number(selectedLocation !== 'Cork');
      const periodLabel = selectedEventPeriod === 'past' ? 'past' : 'upcoming';
      const eventCountLabel = visibleCount + ' ' + periodLabel + ' '
        + (visibleCount === 1 ? 'event' : 'events');
      const locationLabel = selectedLocation === 'Anywhere'
        ? 'anywhere'
        : selectedLocation === 'Not Cork' ? 'not in Cork' : 'in Cork';
      const matchesLabel = visibleCount === 1 ? 'matches' : 'match';
      const activeLabel = activeFilterCount === 1 ? '1 filter active' : activeFilterCount + ' filters active';
      filterSummary.textContent = eventCountLabel + ' ' + locationLabel + ' ' + matchesLabel
        + ' the current filters'
        + (activeFilterCount ? ' · ' + activeLabel : '');
      clearFiltersButton.hidden = activeFilterCount === 0;
    }

    function filterEvents() {
      const rows = Array.from(futureTableBody.querySelectorAll('tr[data-event-row]'));
      let visibleCount = 0;
      rows.forEach(row => {
        row.hidden = !eventMatchesFilters(eventRows.get(row));
        if (!row.hidden) visibleCount += 1;
      });
      const cards = Array.from(eventGrid.querySelectorAll('[data-event-card]'));
      cards.forEach(card => {
        card.hidden = !eventMatchesFilters(eventCards.get(card));
      });
      updateFilterSummary(visibleCount);
      if (cards.length) {
        setGridViewMessage(cards.some(card => !card.hidden)
          ? ''
          : 'No events match the selected filters.');
      }
      renderCalendar();
    }

    function updateFilterButtonState() {
      styleFilterButtons.forEach(button => {
        const filter = button.dataset.filter;
        const isAllButton = filter === 'All';
        button.classList.toggle('active', isAllButton
          ? selectedFilters.size === 0
          : selectedFilters.has(filter));
      });

      iconFilterButtons.forEach(button => {
        const filter = getIconName(button.dataset.iconFilter || '');
        button.classList.toggle('active', selectedIconFilters.has(filter));
      });

      if (newEventsFilterButton) {
        newEventsFilterButton.classList.toggle('active', selectedNewOnly);
        newEventsFilterButton.setAttribute('aria-pressed', String(selectedNewOnly));
      }
    }

    function getIconName(label) {
      return ICON_NAME_BY_LABEL[label] || 'class';
    }

    function styleToken(value) {
      return String(value || '').toLowerCase().replace(/\s+/g, '-');
    }

    function setModalState(modalElement, isOpen) {
      modalElement.classList.toggle('open', isOpen);
      modalElement.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }

    function setGridViewMessage(message) {
      eventGridMessage.textContent = message;
      eventGridMessage.hidden = !message;
    }

    function appendEmptyEventRow() {
      const message = 'No ' + (selectedEventPeriod === 'past' ? 'past' : 'upcoming') + ' events saved.';
      const emptyRow = document.createElement('tr');
      const emptyCell = document.createElement('td');
      emptyCell.className = 'empty-state';
      emptyCell.colSpan = 4;
      emptyCell.textContent = message;
      emptyRow.appendChild(emptyCell);
      futureTableBody.appendChild(emptyRow);
      setGridViewMessage(message);
    }

    function createDetailIcon(label) {
      const wrap = document.createElement('span');
      wrap.className = 'icon-wrap';
      wrap.classList.add('icon-' + getIconName(label));
      wrap.dataset.tooltip = label;
      const iconSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      iconSvg.setAttribute('viewBox', '0 0 24 24');
      iconSvg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#icon-' + getIconName(label));
      use.setAttribute('xlink:href', '#icon-' + getIconName(label));
      iconSvg.appendChild(use);
      wrap.appendChild(iconSvg);
      return wrap;
    }

    function createEventCardIconGroups(iconLabels) {
      const iconsByName = new Map();
      (Array.isArray(iconLabels) ? iconLabels : []).forEach(label => {
        const iconName = getIconName(label);
        if (!iconsByName.has(iconName)) iconsByName.set(iconName, label);
      });

      const groups = document.createElement('div');
      groups.className = 'event-card__icon-groups';
      groups.setAttribute('role', 'group');
      groups.setAttribute('aria-label', 'Event types');

      EVENT_CARD_ICON_GROUPS.forEach(groupLabels => {
        const row = document.createElement('div');
        row.className = 'event-card__icon-row';
        groupLabels.forEach(label => {
          const iconLabel = iconsByName.get(getIconName(label));
          if (!iconLabel) return;
          const icon = createDetailIcon(iconLabel);
          icon.setAttribute('role', 'img');
          icon.setAttribute('aria-label', iconLabel);
          row.appendChild(icon);
        });
        if (row.childElementCount) groups.appendChild(row);
      });

      return groups.childElementCount ? groups : null;
    }

    function createStyleBadge(text, baseClassName) {
      const badge = document.createElement('span');
      badge.className = baseClassName + ' ' + styleToken(text);
      badge.textContent = text;
      return badge;
    }

    function createDetailItem(label, value) {
      const item = document.createElement('div');
      item.className = 'detail-item';

      const labelElement = document.createElement('strong');
      labelElement.textContent = label;

      const valueElement = document.createElement('p');
      valueElement.textContent = value || '';

      item.appendChild(labelElement);
      item.appendChild(valueElement);
      return item;
    }

    function getEventDetailEntries(eventData) {
      const timeParts = parseTimeRange(eventData.time);
      const formattedTime = timeParts.startHour
        ? 'from ' + timeParts.startHour + ':' + timeParts.startMinute + ' to ' + timeParts.endHour + ':' + timeParts.endMinute
        : (eventData.time || '');

      const details = {
        Date: eventData.date,
        Day: parseStoredDate(eventData.date).toLocaleDateString('en-IE', { weekday: 'long' }),
        Time: formattedTime,
        Venue: eventData.venue,
        Address: eventData.address || '',
        Eircode: eventData.eircode || '',
        City: eventData.city || '',
        Price: eventData.price,
      };

      if (eventData.endDate && eventData.endDate !== eventData.date) {
        details['End date'] = eventData.endDate;
      }

      return details;
    }

    function createInfoColumn(eventData) {
      const infoColumn = document.createElement('div');
      const details = getEventDetailEntries(eventData);
      Object.entries(details).forEach(([label, value]) => {
        infoColumn.appendChild(createDetailItem(label, value));
      });
      return infoColumn;
    }

    function formatDateForInput(dateString) {
      if (!dateString) return '';
      const [day, month, year] = String(dateString).split('/').map(Number);
      if (!day || !month || !year) return '';
      return String(year) + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    }

    function addDaysToIsoDate(isoDate, dayOffset) {
      const [year, month, day] = String(isoDate).split('-').map(Number);
      if (!year || !month || !day) return isoDate;
      const date = new Date(year, month - 1, day + dayOffset);
      const nextYear = date.getFullYear();
      const nextMonth = String(date.getMonth() + 1).padStart(2, '0');
      const nextDay = String(date.getDate()).padStart(2, '0');
      return '' + nextYear + '-' + nextMonth + '-' + nextDay;
    }

    function updateWeeklyEventsControls() {
      if (!multipleWeeklyEventsCheckbox || !weeklyEventsCountSlider || !weeklyEventsCountValue) return;
      const isEnabled = multipleWeeklyEventsCheckbox.checked;
      weeklyEventsCountSlider.disabled = !isEnabled;
      weeklyEventsCountValue.textContent = String(weeklyEventsCountSlider.value || '2');
    }

    function resetWeeklyEventsControls() {
      if (!multipleWeeklyEventsCheckbox || !weeklyEventsCountSlider || !weeklyEventsCountValue) return;
      multipleWeeklyEventsCheckbox.checked = false;
      weeklyEventsCountSlider.value = '2';
      weeklyEventsCountSlider.disabled = true;
      weeklyEventsCountValue.textContent = '2';
    }

    function formatIcsLocalDateTime(dateObj) {
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      const hours = String(dateObj.getHours()).padStart(2, '0');
      const minutes = String(dateObj.getMinutes()).padStart(2, '0');
      const seconds = String(dateObj.getSeconds()).padStart(2, '0');
      return '' + year + month + day + 'T' + hours + minutes + seconds;
    }

    function formatIcsUtcStamp(dateObj) {
      const year = dateObj.getUTCFullYear();
      const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getUTCDate()).padStart(2, '0');
      const hours = String(dateObj.getUTCHours()).padStart(2, '0');
      const minutes = String(dateObj.getUTCMinutes()).padStart(2, '0');
      const seconds = String(dateObj.getUTCSeconds()).padStart(2, '0');
      return '' + year + month + day + 'T' + hours + minutes + seconds + 'Z';
    }

    function escapeIcsText(value) {
      return String(value || '')
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\r?\n/g, '\\n');
    }

    function downloadCalendarIcs() {
      if (!selectedEventId) return;

      const eventData = cachedEvents.find(item => item.id === selectedEventId);
      if (!eventData) {
        window.alert('Could not find event data to export.');
        return;
      }

      const dateParts = String(eventData.date || '').split('/').map(Number);
      const endDateParts = String(eventData.endDate || eventData.date || '').split('/').map(Number);
      const timeParts = parseTimeRange(eventData.time);
      if (dateParts.length !== 3 || endDateParts.length !== 3 || !timeParts.startHour) {
        window.alert('Event date/time is not in the expected format for calendar export.');
        return;
      }

      const [day, month, year] = dateParts;
      const [endDay, endMonth, endYear] = endDateParts;
      const startDate = new Date(
        year,
        month - 1,
        day,
        Number(timeParts.startHour),
        Number(timeParts.startMinute),
        0,
        0
      );
      const endDate = new Date(
        endYear,
        endMonth - 1,
        endDay,
        Number(timeParts.endHour),
        Number(timeParts.endMinute),
        0,
        0
      );
      if (endDate <= startDate) {
        endDate.setDate(endDate.getDate() + 1);
      }

      const locationParts = [eventData.venue, eventData.address, eventData.eircode, eventData.city]
        .map(part => String(part || '').trim())
        .filter(Boolean);
      const location = locationParts.join(', ');

      const descriptionParts = [
        String(eventData.description || '').trim(),
        String(eventData.organiser || '').trim() ? 'Organised by: ' + String(eventData.organiser || '').trim() : '',
        String(eventData.additionalInfoLink || '').trim(),
      ].filter(Boolean);

      const uid = String(eventData.id || Date.now()) + '@corkswingdanceevents';
      const nowStamp = formatIcsUtcStamp(new Date());
      const icsLines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Cork Swing Dance Events//Event Calendar//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:' + escapeIcsText(uid),
        'DTSTAMP:' + nowStamp,
        'DTSTART:' + formatIcsLocalDateTime(startDate),
        'DTEND:' + formatIcsLocalDateTime(endDate),
        'SUMMARY:' + escapeIcsText(eventData.title || 'Swing Dance Event'),
        'LOCATION:' + escapeIcsText(location),
        'DESCRIPTION:' + escapeIcsText(descriptionParts.join('\n\n')),
        'END:VEVENT',
        'END:VCALENDAR',
      ];

      const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      const safeName = String(eventData.title || 'event')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      anchor.download = (safeName || 'event') + '.ics';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    }

    function parseTimeRange(timeString) {
      const match = String(timeString || '').match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);
      if (!match) {
        return {
          startHour: '',
          startMinute: '',
          endHour: '',
          endMinute: '',
        };
      }
      return {
        startHour: String(Number(match[1])).padStart(2, '0'),
        startMinute: match[2],
        endHour: String(Number(match[3])).padStart(2, '0'),
        endMinute: match[4],
      };
    }

    function getStartTimeSortValue(timeString) {
      const parts = parseTimeRange(timeString);
      if (!parts.startHour || !parts.startMinute) return Number.MAX_SAFE_INTEGER;
      return (Number(parts.startHour) * 60) + Number(parts.startMinute);
    }

    function syncSelectedStyleOrderFromInputs() {
      selectedStyleOrder = styleInputs
        .filter(input => input.checked)
        .map(input => input.value);
    }

    function handleStyleInputChange(event) {
      const styleValue = String(event.target.value || '');
      if (!styleValue) return;
      if (event.target.checked) {
        selectedStyleOrder = selectedStyleOrder.filter(value => value !== styleValue);
        selectedStyleOrder.push(styleValue);
        return;
      }
      selectedStyleOrder = selectedStyleOrder.filter(value => value !== styleValue);
    }

    function setCheckboxGroupValues(fieldName, values) {
      const selected = new Set(Array.isArray(values) ? values : []);
      editorForm.querySelectorAll('input[name="' + fieldName + '"]').forEach(input => {
        input.checked = selected.has(input.value);
      });
    }

    function prefillEditorForm(eventData) {
      editorForm.reset();
      resetWeeklyEventsControls();
      selectedStyleOrder = [];

      if (venueSelect) {
        venueSelect.value = eventData.venueId || '';
      }

      editorForm.elements.title.value = eventData.title || '';
      editorForm.elements.date.value = formatDateForInput(eventData.date);
      editorForm.elements.endDate.value = formatDateForInput(eventData.endDate || eventData.date);
      const timeParts = parseTimeRange(eventData.time);
      editorForm.elements.startHour.value = timeParts.startHour;
      editorForm.elements.startMinute.value = timeParts.startMinute;
      editorForm.elements.endHour.value = timeParts.endHour;
      editorForm.elements.endMinute.value = timeParts.endMinute;
      editorForm.elements.venue.value = eventData.venue || '';
      editorForm.elements.address.value = eventData.address || '';
      editorForm.elements.eircode.value = eventData.eircode || '';
      editorForm.elements.city.value = eventData.city || '';
      editorForm.elements.price.value = eventData.price || '';
      editorForm.elements.description.value = eventData.description || '';
      editorForm.elements.organiser.value = eventData.organiser || '';
      editorForm.elements.additionalInfoLink.value = eventData.additionalInfoLink || '';

      updateVenueFieldsState();

      setCheckboxGroupValues('styles', eventData.styles);
      setCheckboxGroupValues('icons', eventData.icons);
      selectedStyleOrder = Array.isArray(eventData.styles) ? eventData.styles.slice() : [];
      shouldSyncEndDateWithStart = editorForm.elements.endDate.value === editorForm.elements.date.value;
    }

    function showEventDetails(eventData, eventId) {
      selectedEventId = eventId;
      const isPastEvent = selectedEventPeriod === 'past';
      editEventButton.closest('li').hidden = isPastEvent;
      cancelEventButton.closest('li').hidden = isPastEvent;
      detailContent.innerHTML = '';

      const heading = document.createElement('h2');
      heading.id = 'detail-title';
      heading.textContent = eventData.title;
      detailContent.appendChild(heading);

      const styles = document.createElement('div');
      styles.className = 'detail-buttons';
      (Array.isArray(eventData.styles) ? eventData.styles : []).forEach(style => {
        styles.appendChild(createStyleBadge(style, 'detail-button'));
      });
      detailContent.appendChild(styles);

      const icons = document.createElement('div');
      icons.className = 'detail-icons';
      (Array.isArray(eventData.icons) ? eventData.icons : []).forEach(icon => {
        icons.appendChild(createDetailIcon(icon));
      });
      detailContent.appendChild(icons);

      const grid = document.createElement('div');
      grid.className = 'detail-grid';
      const infoColumn = createInfoColumn(eventData);

      const descriptionColumn = document.createElement('div');
      const descriptionHeading = document.createElement('h3');
      descriptionHeading.textContent = 'What to expect';
      const description = document.createElement('p');
      description.textContent = eventData.description || '';
      descriptionColumn.appendChild(descriptionHeading);
      descriptionColumn.appendChild(description);

      grid.appendChild(infoColumn);
      grid.appendChild(descriptionColumn);
      detailContent.appendChild(grid);

      const organiser = document.createElement('p');
      organiser.textContent = 'Organised by: ';
      const organiserName = document.createElement('strong');
      organiserName.textContent = eventData.organiser || '';
      organiser.appendChild(organiserName);

      const additionalInfoLink = String(eventData.additionalInfoLink || '').trim();
      if (additionalInfoLink) {
        organiser.appendChild(document.createTextNode(' | Additional information: '));
        const link = document.createElement('a');
        link.href = additionalInfoLink;
        link.textContent = additionalInfoLink;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        organiser.appendChild(link);
      }

      detailContent.appendChild(organiser);
      setModalState(detailsModal, true);
    }

    function closeEventDetails() {
      setModalState(detailsModal, false);
      selectedEventId = null;
      closeEventActionsMenu();
    }

    function closeEventActionsMenu() {
      if (!eventActionsMenu || !eventActionsToggle) return;
      eventActionsMenu.classList.remove('open');
      eventActionsToggle.setAttribute('aria-expanded', 'false');
    }

    function closeEventPeriodMenu() {
      eventPeriodMenu.hidden = true;
      eventPeriodToggleButton.setAttribute('aria-expanded', 'false');
    }

    function toggleEventActionsMenu() {
      if (!eventActionsMenu || !eventActionsToggle) return;
      const willOpen = !eventActionsMenu.classList.contains('open');
      eventActionsMenu.classList.toggle('open', willOpen);
      eventActionsToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }

    function setEditorDatePickerMin() {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const year = tomorrow.getFullYear();
      const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const day = String(tomorrow.getDate()).padStart(2, '0');
      const minDate = year + '-' + month + '-' + day;
      editorDateInput.min = minDate;
      if (editorEndDateInput) {
        editorEndDateInput.min = minDate;
      }
    }

    function getTimeRangeFromEditorInputs() {
      if (!editorStartHourInput || !editorStartMinuteInput || !editorEndHourInput || !editorEndMinuteInput) {
        return null;
      }

      const startHour = String(editorStartHourInput.value || '').trim();
      const startMinute = String(editorStartMinuteInput.value || '').trim();
      const endHour = String(editorEndHourInput.value || '').trim();
      const endMinute = String(editorEndMinuteInput.value || '').trim();

      if (!startHour || !startMinute || !endHour || !endMinute) {
        return null;
      }

      return {
        startMinutes: (Number(startHour) * 60) + Number(startMinute),
        endMinutes: (Number(endHour) * 60) + Number(endMinute),
      };
    }

    function autoAdjustEndDateForEarlierEndTime() {
      if (!editorDateInput || !editorEndDateInput) return;
      if (!editorDateInput.value || !editorEndDateInput.value) return;

      const timeRange = getTimeRangeFromEditorInputs();
      if (!timeRange) return;

      const { startMinutes, endMinutes } = timeRange;
      if (editorEndDateInput.value === editorDateInput.value && endMinutes < startMinutes) {
        editorEndDateInput.value = addDaysToIsoDate(editorDateInput.value, 1);
        shouldSyncEndDateWithStart = false;
      }
    }

    function syncEndDateFromStartDate(force = false) {
      if (!editorDateInput || !editorEndDateInput) return;
      if (force || shouldSyncEndDateWithStart || !editorEndDateInput.value) {
        editorEndDateInput.value = editorDateInput.value || '';
      }
    }

    function updateEndDateSyncPreference() {
      if (!editorDateInput || !editorEndDateInput) return;
      shouldSyncEndDateWithStart = !editorEndDateInput.value || editorEndDateInput.value === editorDateInput.value;
    }

    function setEditorMode(isEditMode) {
      if (editorTitle) {
        editorTitle.textContent = isEditMode ? 'Edit event' : 'Create event';
      }
      if (editorSubmitButton) {
        editorSubmitButton.textContent = isEditMode ? 'Save changes' : 'Create event';
      }
    }

    function openEditorModal(prefillData = null, options = {}) {
      const isEditMode = options.mode === 'edit' && prefillData && prefillData.id;
      editingEventId = isEditMode ? prefillData.id : null;
      setEditorMode(Boolean(editingEventId));
      setModalState(editorModal, true);
      setEditorDatePickerMin();
      editorForm.reset();
      selectedStyleOrder = [];
      shouldSyncEndDateWithStart = true;
      resetWeeklyEventsControls();
      if (venueSelect) {
        venueSelect.value = '';
      }
      updateVenueFieldsState();
      syncEndDateFromStartDate(true);
      if (prefillData) {
        prefillEditorForm(prefillData);
      }
    }

    function closeEditorModal() {
      setModalState(editorModal, false);
      editorForm.reset();
      selectedStyleOrder = [];
      shouldSyncEndDateWithStart = true;
      resetWeeklyEventsControls();
      editingEventId = null;
      setEditorMode(false);
    }

    async function submitEditorForm(event) {
      event.preventDefault();

      const formData = new FormData(editorForm);
      const title = String(formData.get('title') || '').trim();
      const rawDate = String(formData.get('date') || '').trim();
      const rawEndDate = String(formData.get('endDate') || rawDate).trim();
      const startHour = String(formData.get('startHour') || '').trim();
      const startMinute = String(formData.get('startMinute') || '').trim();
      const endHour = String(formData.get('endHour') || '').trim();
      const endMinute = String(formData.get('endMinute') || '').trim();
      const venue = String(formData.get('venue') || '').trim();
      const address = String(formData.get('address') || '').trim();
      const eircode = String(formData.get('eircode') || '').trim();
      const city = String(formData.get('city') || '').trim();
      const price = String(formData.get('price') || '').trim();
      const description = String(formData.get('description') || '').trim();
      const organiser = String(formData.get('organiser') || '').trim();
      const additionalInfoLink = String(formData.get('additionalInfoLink') || '').trim();
      const styles = selectedStyleOrder.slice();
      const icons = formData.getAll('icons');
      const selectedVenueId = String(formData.get('venueId') || '').trim();
      const createMultipleWeekly = formData.get('multipleWeeklyEvents') === 'on';
      const weeklyEventsCountRaw = Number.parseInt(String(formData.get('weeklyEventsCount') || '2'), 10);
      const weeklyEventsCount = createMultipleWeekly
        ? Math.min(6, Math.max(2, Number.isNaN(weeklyEventsCountRaw) ? 2 : weeklyEventsCountRaw))
        : 1;

      const startMinutes = (Number(startHour) * 60) + Number(startMinute);
      const endMinutes = (Number(endHour) * 60) + Number(endMinute);
      let normalizedRawEndDate = rawEndDate;
      if (rawDate && rawEndDate === rawDate && endMinutes < startMinutes) {
        normalizedRawEndDate = addDaysToIsoDate(rawDate, 1);
        if (editorEndDateInput) {
          editorEndDateInput.value = normalizedRawEndDate;
        }
        shouldSyncEndDateWithStart = false;
      }

      const time = startHour && startMinute && endHour && endMinute
        ? startHour + ':' + startMinute + ' - ' + endHour + ':' + endMinute
        : '';

      const requiresVenueFields = !selectedVenueId;
      if (!title || !rawDate || !time || !price || !description || !organiser
        || (requiresVenueFields && (!venue || !address || !eircode || !city))) {
        window.alert('Please fill in all fields and select at least one dance style.');
        return;
      }

      if (!editingEventId && rawDate < editorDateInput.min) {
        window.alert('Please choose a future date.');
        return;
      }

      if (!normalizedRawEndDate || normalizedRawEndDate < rawDate) {
        window.alert('End date must be the same day or after the start date.');
        return;
      }

      if (normalizedRawEndDate === rawDate && endMinutes <= startMinutes) {
        window.alert('For same-day events, end time must be later than start time.');
        return;
      }

      let venueId;
      try {
        venueId = await resolveVenueId(formData);
      } catch (error) {
        window.alert('Could not resolve venue: ' + error.message);
        return;
      }

      const selectedVenue = cachedVenues.find(item => item.id === venueId);
      const resolvedVenueName = selectedVenue ? String(selectedVenue.name || '').trim() : venue;
      const resolvedAddress = selectedVenue ? String(selectedVenue.address || '').trim() : address;
      const resolvedEircode = selectedVenue ? String(selectedVenue.eircode || '').trim() : eircode;
      const resolvedCity = selectedVenue ? String(selectedVenue.city || '').trim() : city;

      if (!resolvedVenueName || !resolvedAddress || !resolvedEircode || !resolvedCity) {
        window.alert('Please provide complete venue details.');
        return;
      }

      const eventData = {
        title,
        styles,
        icons,
        time,
        venueId,
        venue: resolvedVenueName,
        address: resolvedAddress,
        eircode: resolvedEircode,
        city: resolvedCity,
        price,
        description,
        organiser,
        additionalInfoLink,
      };

      try {
        if (editingEventId) {
          await updateEvent(editingEventId, rawDate, normalizedRawEndDate, eventData);
        } else {
          for (let eventIndex = 0; eventIndex < weeklyEventsCount; eventIndex += 1) {
            const eventRawDate = addDaysToIsoDate(rawDate, eventIndex * 7);
            const eventRawEndDate = addDaysToIsoDate(normalizedRawEndDate, eventIndex * 7);
            const currentEventData = {
              ...eventData,
              date: formatDateDDMMYYYY(new Date(eventRawDate)),
              endDate: formatDateDDMMYYYY(new Date(eventRawEndDate)),
            };
            await createEvent(eventRawDate, eventRawEndDate, currentEventData);
          }
        }
        closeEditorModal();
        closeEventDetails();
        renderTables();
        filterEvents();
      } catch (error) {
        window.alert((editingEventId ? 'Could not update event: ' : 'Could not create event: ') + error.message);
      }
    }

    async function cancelSelectedEvent() {
      if (!selectedEventId) return;

      const password = window.prompt('Enter the password to cancel this event:');
      if (password === null) return;
      if (password.trim() !== CANCEL_PASSWORD) {
        window.alert('Incorrect password. The event was not cancelled.');
        return;
      }
      if (!window.confirm('Are you sure you want to cancel this event?')) return;

      try {
        await deleteEvent(selectedEventId);
        closeEventDetails();
        renderTables();
      } catch (error) {
        window.alert('Could not cancel event: ' + error.message);
      }
    }

    function duplicateSelectedEvent() {
      if (!selectedEventId) return;

      const eventToDuplicate = cachedEvents.find(item => item.id === selectedEventId);
      if (!eventToDuplicate) return;

      closeEventDetails();
      openEditorModal(eventToDuplicate, { mode: 'create' });
    }

    function editSelectedEvent() {
      if (!selectedEventId) return;

      const password = window.prompt('Enter the password to edit this event:');
      if (password === null) return;
      if (password.trim() !== CANCEL_PASSWORD) {
        window.alert('Incorrect password. The event was not edited.');
        return;
      }

      const eventToEdit = cachedEvents.find(item => item.id === selectedEventId);
      if (!eventToEdit) return;

      closeEventDetails();
      openEditorModal(eventToEdit, { mode: 'edit' });
    }

    function createNewEventBadge() {
      const badge = document.createElement('span');
      badge.className = 'new-event-badge';
      badge.textContent = 'NEW';
      badge.setAttribute('aria-label', 'Added within the last 7 days');
      return badge;
    }

    function getCalendarEventDateRange(event) {
      const startDate = parseStoredDate(event.date);
      const parsedEndDate = parseStoredDate(event.endDate || event.date);
      const endTime = parseTimeRange(event.time);
      const endTimeInMinutes = Number(endTime.endHour) * 60 + Number(endTime.endMinute);
      const calendarSpanCutoffMinutes = 11 * 60;
      const spansCalendarDays = parsedEndDate > startDate
        && endTime.endHour !== ''
        && endTimeInMinutes > calendarSpanCutoffMinutes;
      return {
        startDate,
        endDate: spansCalendarDays ? parsedEndDate : startDate,
      };
    }

    function getCalendarDayIndex(date) {
      return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
    }

    function getEventBoundaryTime(time, boundary) {
      const range = parseTimeRange(time);
      const hour = boundary === 'start' ? range.startHour : range.endHour;
      const minute = boundary === 'start' ? range.startMinute : range.endMinute;
      return hour && minute ? hour + ':' + minute : '';
    }

    function createCalendarEventButton(event, options = {}) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-event';
      const { startDate, endDate } = getCalendarEventDateRange(event);
      const isMultiDay = getCalendarDayIndex(startDate) < getCalendarDayIndex(endDate);

      if (options.agendaDate) {
        const agendaDay = getCalendarDayIndex(options.agendaDate);
        const startDay = getCalendarDayIndex(startDate);
        const endDay = getCalendarDayIndex(endDate);
        let status = '';
        let time = '';
        if (isMultiDay) {
          if (agendaDay === startDay) status = 'Starts';
          else if (agendaDay === endDay) status = 'Ends';
          else status = 'Continues';
          if (status === 'Starts') time = getEventBoundaryTime(event.time, 'start');
          if (status === 'Ends') time = getEventBoundaryTime(event.time, 'end');
        } else {
          time = createEventTimeDisplay(event)?.textContent || '';
        }

        if (status) {
          const statusLabel = document.createElement('span');
          statusLabel.className = 'calendar-event__status';
          statusLabel.textContent = status;
          button.appendChild(statusLabel);
        }

        const title = document.createElement('span');
        title.textContent = event.title;
        button.appendChild(title);

        if (time) {
          const timeLabel = document.createElement('span');
          timeLabel.className = 'calendar-event__time';
          timeLabel.textContent = time;
          button.appendChild(timeLabel);
        }

        button.setAttribute('aria-label', [status, event.title, time].filter(Boolean).join(', '));
      } else {
        button.textContent = event.title;
        if (options.continuesBefore) button.classList.add('calendar-event--continues-before');
        if (options.continuesAfter) button.classList.add('calendar-event--continues-after');
        const continuation = [
          options.continuesBefore ? 'Continues from the previous week' : '',
          options.continuesAfter ? 'Continues into the next week' : '',
        ].filter(Boolean).join('; ');
        button.setAttribute('aria-label', continuation ? event.title + '. ' + continuation : event.title);
        if (continuation) button.title = continuation;
      }

      if (isNewEvent(event.createdAt)) {
        button.classList.add('new-event');
        button.appendChild(createNewEventBadge());
      }
      button.addEventListener('click', () => showEventDetails(event, event.id));
      return button;
    }

    function renderCalendar() {
      const today = new Date();
      const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      if (calendarMonth < currentMonth) calendarMonth = currentMonth;
      calendarPreviousButton.disabled = calendarMonth <= currentMonth;
      calendarMonthLabel.textContent = calendarMonth.toLocaleDateString('en-IE', {
        month: 'long',
        year: 'numeric',
      });
      calendarGrid.replaceChildren();
      calendarAgenda.replaceChildren();
      calendarMessage.textContent = calendarLoadError;
      if (calendarLoadError) return;
      if (selectedEventPeriod === 'past') {
        calendarMessage.textContent = 'Past events are available in list or grid view.';
        return;
      }

      const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
      const monthEnd = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0);
      const monthEvents = cachedEvents.filter(event => {
        const { startDate, endDate } = getCalendarEventDateRange(event);
        return endDate >= monthStart
          && startDate <= monthEnd
          && isFutureEvent(event.endDate || event.date)
          && eventMatchesFilters(event);
      }).sort((a, b) => {
        const dateDiff = parseStoredDate(a.date) - parseStoredDate(b.date);
        return dateDiff || getStartTimeSortValue(a.time) - getStartTimeSortValue(b.time);
      });

      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(day => {
        const heading = document.createElement('div');
        heading.className = 'calendar-weekday';
        heading.textContent = day;
        calendarGrid.appendChild(heading);
      });

      const firstWeekday = (calendarMonth.getDay() + 6) % 7;
      const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
      const weekCount = Math.ceil((firstWeekday + daysInMonth) / 7);
      for (let weekIndex = 0; weekIndex < weekCount; weekIndex += 1) {
        const weekStart = new Date(
          calendarMonth.getFullYear(),
          calendarMonth.getMonth(),
          1 - firstWeekday + (weekIndex * 7),
        );
        const weekEnd = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6);
        const week = document.createElement('div');
        week.className = 'calendar-week';

        const eventsForWeek = monthEvents.filter(event => {
          const range = getCalendarEventDateRange(event);
          return range.startDate <= weekEnd && range.endDate >= weekStart;
        });
        const laneEndColumns = [];
        const weekSegments = eventsForWeek.map(event => {
          const { startDate, endDate } = getCalendarEventDateRange(event);
          const startColumn = Math.max(0, getCalendarDayIndex(startDate) - getCalendarDayIndex(weekStart));
          const endColumn = Math.min(6, getCalendarDayIndex(endDate) - getCalendarDayIndex(weekStart));
          let lane = laneEndColumns.findIndex(lastColumn => lastColumn < startColumn);
          if (lane === -1) {
            lane = laneEndColumns.length;
            laneEndColumns.push(endColumn);
          } else {
            laneEndColumns[lane] = endColumn;
          }
          return { event, startDate, endDate, startColumn, endColumn, lane };
        });

        for (let column = 0; column < 7; column += 1) {
          const date = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + column);
          const cell = document.createElement('div');
          cell.className = 'calendar-day';
          cell.style.gridColumn = String(column + 1);

          if (date.getMonth() !== calendarMonth.getMonth()) {
            cell.classList.add('calendar-day--outside');
            cell.setAttribute('aria-hidden', 'true');
          } else {
            const dateLabel = date.toLocaleDateString('en-IE', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
            });
            if (date.toDateString() === today.toDateString()) cell.classList.add('today');
            const dayNumber = document.createElement('span');
            dayNumber.className = 'calendar-day-number';
            dayNumber.textContent = String(date.getDate());
            dayNumber.setAttribute('aria-label', dateLabel);
            cell.appendChild(dayNumber);

            const dayIndex = getCalendarDayIndex(date);
            const eventsForDay = monthEvents.filter(event => {
              const range = getCalendarEventDateRange(event);
              return getCalendarDayIndex(range.startDate) <= dayIndex
                && getCalendarDayIndex(range.endDate) >= dayIndex;
            });
            if (eventsForDay.length) {
              const heading = document.createElement('h4');
              heading.textContent = dateLabel;
              calendarAgenda.appendChild(heading);
              eventsForDay.forEach(event => {
                calendarAgenda.appendChild(createCalendarEventButton(event, { agendaDate: date }));
              });
            }
          }
          week.appendChild(cell);
        }

        weekSegments.forEach(segment => {
          const button = createCalendarEventButton(segment.event, {
            continuesBefore: segment.startDate < weekStart,
            continuesAfter: segment.endDate > weekEnd,
          });
          button.style.gridColumn = (segment.startColumn + 1) + ' / ' + (segment.endColumn + 2);
          button.style.gridRow = '1';
          button.style.marginTop = (32 + (segment.lane * 28)) + 'px';
          week.appendChild(button);
        });

        calendarGrid.appendChild(week);
      }

      if (!monthEvents.length) {
        calendarMessage.textContent = 'No upcoming events match the filters for this month.';
      }
    }

    function setEventView(view) {
      if (view === 'calendar' && selectedEventPeriod === 'past') return;
      listView.hidden = view !== 'list';
      gridView.hidden = view !== 'grid';
      calendarView.hidden = view !== 'calendar';
      listViewButton.classList.toggle('active', view === 'list');
      gridViewButton.classList.toggle('active', view === 'grid');
      calendarViewButton.classList.toggle('active', view === 'calendar');
      listViewButton.setAttribute('aria-pressed', String(view === 'list'));
      gridViewButton.setAttribute('aria-pressed', String(view === 'grid'));
      calendarViewButton.setAttribute('aria-pressed', String(view === 'calendar'));
      if (view === 'calendar') renderCalendar();
    }

    function createEventDateDisplay(event) {
      const parsedDate = parseStoredDate(event.date);
      const [day, month, year] = event.date.split('/');
      const dateElement = document.createElement('time');
      dateElement.className = 'event-date';
      dateElement.dateTime = year + '-' + month.padStart(2, '0') + '-' + day.padStart(2, '0');

      const weekday = document.createElement('span');
      weekday.className = 'event-date__weekday';
      weekday.textContent = parsedDate.toLocaleDateString('en-IE', { weekday: 'short' });

      const mainDate = document.createElement('span');
      mainDate.className = 'event-date__main';

      const dayNumber = document.createElement('strong');
      dayNumber.className = 'event-date__day';
      dayNumber.textContent = String(parsedDate.getDate()).padStart(2, '0');

      const monthName = document.createElement('span');
      monthName.className = 'event-date__month';
      monthName.textContent = parsedDate.toLocaleDateString('en-IE', { month: 'short' });

      mainDate.appendChild(dayNumber);
      mainDate.appendChild(monthName);
      dateElement.appendChild(weekday);
      dateElement.appendChild(mainDate);

      if (selectedEventPeriod === 'past' || parsedDate.getFullYear() !== new Date().getFullYear()) {
        const yearLabel = document.createElement('span');
        yearLabel.className = 'event-date__year';
        yearLabel.textContent = String(parsedDate.getFullYear());
        dateElement.appendChild(yearLabel);
      }

      return dateElement;
    }

    function createEventTimeDisplay(event) {
      const eventTime = String(event.time || '').trim()
        .replace(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/, '$1–$2');
      if (!eventTime) return null;

      const timeLabel = document.createElement('span');
      timeLabel.className = 'event-date__time';
      const endDateDiffers = event.endDate && event.endDate !== event.date;
      timeLabel.textContent = eventTime + (endDateDiffers ? '*' : '');
      if (endDateDiffers) {
        timeLabel.title = 'Ends on ' + event.endDate;
        timeLabel.setAttribute('aria-label', eventTime + ', ends on ' + event.endDate);
      }
      return timeLabel;
    }

    function createEventMeta(event) {
      const meta = document.createElement('div');
      meta.className = 'event-meta';

      const venueAndCity = [event.venue, event.city]
        .map(value => String(value || '').trim())
        .filter(Boolean)
        .join(' · ');
      if (venueAndCity) {
        const venue = document.createElement('span');
        venue.className = 'event-meta__venue';
        venue.textContent = venueAndCity;
        meta.appendChild(venue);
      }

      return meta.childElementCount ? meta : null;
    }

    function renderEventCard(event) {
      const card = document.createElement('article');
      card.className = 'event-card';
      card.dataset.eventCard = 'true';
      card.setAttribute('role', 'listitem');
      eventCards.set(card, event);

      const header = document.createElement('div');
      header.className = 'event-card__header';
      const when = document.createElement('div');
      when.className = 'event-card__when';
      when.appendChild(createEventDateDisplay(event));
      const eventTime = createEventTimeDisplay(event);
      if (eventTime) when.appendChild(eventTime);
      header.appendChild(when);
      const headerSide = document.createElement('div');
      headerSide.className = 'event-card__header-side';
      if (isNewEvent(event.createdAt)) {
        headerSide.appendChild(createNewEventBadge());
      }
      const iconGroups = createEventCardIconGroups(event.icons);
      if (iconGroups) headerSide.appendChild(iconGroups);
      if (headerSide.childElementCount) header.appendChild(headerSide);
      card.appendChild(header);

      const title = document.createElement('h3');
      title.className = 'event-card__title';
      title.textContent = event.title;
      card.appendChild(title);

      const meta = createEventMeta(event);
      if (meta) card.appendChild(meta);

      if (Array.isArray(event.styles) && event.styles.length) {
        const styles = document.createElement('div');
        styles.className = 'event-card__styles';
        event.styles.forEach(style => {
          styles.appendChild(createStyleBadge(style, 'style-chip'));
        });
        card.appendChild(styles);
      }

      const footer = document.createElement('div');
      footer.className = 'event-card__footer';
      const infoButton = document.createElement('button');
      infoButton.className = 'button event-card__info';
      infoButton.textContent = 'Info';
      infoButton.type = 'button';
      infoButton.setAttribute('aria-label', 'More details for ' + event.title);
      infoButton.addEventListener('click', () => showEventDetails(event, event.id));
      footer.appendChild(infoButton);
      card.appendChild(footer);

      return card;
    }

    function renderEventRow(event) {
      const row = document.createElement('tr');
      row.dataset.eventRow = 'true';
      eventRows.set(row, event);
      const isNew = isNewEvent(event.createdAt);
      row.dataset.isNew = String(isNew);
      if (isNew) row.classList.add('new-event-row');

      const eventCell = document.createElement('td');
      const summary = document.createElement('div');
      summary.className = 'event-summary';
      const title = document.createElement('strong');
      title.className = 'event-summary__title';
      title.textContent = event.title;
      if (isNew) {
        title.appendChild(createNewEventBadge());
      }
      summary.appendChild(title);
      const meta = createEventMeta(event);
      if (meta) summary.appendChild(meta);
      if (Array.isArray(event.styles) && event.styles.length) {
        const styles = document.createElement('div');
        styles.className = 'event-summary__styles';
        event.styles.forEach(style => {
          styles.appendChild(createStyleBadge(style, 'style-chip'));
        });
        summary.appendChild(styles);
      }
      eventCell.appendChild(summary);

      const dateCell = document.createElement('td');
      dateCell.appendChild(createEventDateDisplay(event));
      const eventTime = createEventTimeDisplay(event);
      if (eventTime) {
        dateCell.appendChild(eventTime);
      }

      const detailsCell = document.createElement('td');
      const button = document.createElement('button');
      button.className = 'button';
      button.textContent = 'Info';
      button.type = 'button';
      button.addEventListener('click', () => showEventDetails(event, event.id));
      detailsCell.appendChild(button);

      const iconsCell = document.createElement('td');
      iconsCell.className = 'icon-cell';
      const iconGroups = createEventCardIconGroups(event.icons);
      if (iconGroups) {
        iconGroups.classList.add('event-list__icon-groups');
        iconsCell.appendChild(iconGroups);
      }

      row.appendChild(dateCell);
      row.appendChild(eventCell);
      row.appendChild(iconsCell);
      row.appendChild(detailsCell);
      return row;
    }

    async function renderTables() {
      const renderSequence = ++tableRenderSequence;
      const period = selectedEventPeriod;
      clearTables();
      cachedEvents = [];
      calendarLoadError = '';

      if (!isSupabaseConfigured()) {
        calendarLoadError = 'Set SUPABASE_URL and SUPABASE_ANON_KEY in this file to load events.';
        futureTableBody.innerHTML = '<tr><td class="empty-state" colspan="4">' + calendarLoadError + '</td></tr>';
        setGridViewMessage(calendarLoadError);
        filterEvents();
        return;
      }

      try {
        const venues = await getSavedVenues();
        if (renderSequence !== tableRenderSequence) return;
        cachedVenues = venues;
        populateVenueOptions();
        updateVenueFieldsState();
      } catch (error) {
        if (renderSequence !== tableRenderSequence) return;
        cachedVenues = [];
        populateVenueOptions();
      }

      try {
        const events = await getSavedEvents(period);
        if (renderSequence !== tableRenderSequence) return;
        cachedEvents = events;
      } catch (error) {
        if (renderSequence !== tableRenderSequence) return;
        calendarLoadError = 'Could not load events: ' + error.message;
        futureTableBody.innerHTML = '<tr><td class="empty-state" colspan="4">' + calendarLoadError + '</td></tr>';
        setGridViewMessage(calendarLoadError);
        filterEvents();
        return;
      }

      if (cachedEvents.length === 0) {
        appendEmptyEventRow();
        filterEvents();
        return;
      }

      const eventsForList = period === 'past'
        ? cachedEvents
        : cachedEvents
          .filter(item => isFutureEvent(item.endDate || item.date))
          .sort((a, b) => {
            const dateDiff = parseStoredDate(a.date) - parseStoredDate(b.date);
            if (dateDiff !== 0) return dateDiff;
            return getStartTimeSortValue(a.time) - getStartTimeSortValue(b.time);
          });

      if (eventsForList.length === 0) {
        appendEmptyEventRow();
      } else {
        eventsForList.forEach(event => {
          futureTableBody.appendChild(renderEventRow(event));
          eventGrid.appendChild(renderEventCard(event));
        });
      }
      filterEvents();
    }

    listViewButton.addEventListener('click', () => setEventView('list'));
    gridViewButton.addEventListener('click', () => setEventView('grid'));
    calendarViewButton.addEventListener('click', () => setEventView('calendar'));
    eventPeriodToggleButton.addEventListener('click', () => {
      const willOpen = eventPeriodMenu.hidden;
      eventPeriodMenu.hidden = !willOpen;
      eventPeriodToggleButton.setAttribute('aria-expanded', String(willOpen));
    });
    calendarPreviousButton.addEventListener('click', () => {
      if (calendarPreviousButton.disabled) return;
      calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
      renderCalendar();
    });
    calendarNextButton.addEventListener('click', () => {
      calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
      renderCalendar();
    });
    closeDetailsButton.addEventListener('click', closeEventDetails);
    addToCalendarButton.addEventListener('click', downloadCalendarIcs);
    editEventButton.addEventListener('click', editSelectedEvent);
    duplicateEventButton.addEventListener('click', duplicateSelectedEvent);
    cancelEventButton.addEventListener('click', cancelSelectedEvent);
    if (eventActionsToggle) {
      eventActionsToggle.addEventListener('click', event => {
        event.stopPropagation();
        toggleEventActionsMenu();
      });
    }
    [editEventButton, duplicateEventButton, cancelEventButton].forEach(button => {
      if (!button) return;
      button.addEventListener('click', closeEventActionsMenu);
    });
    openEditorButton.addEventListener('click', openEditorModal);
    aboutButton.addEventListener('click', () => aboutDialog.showModal());
    closeAboutButton.addEventListener('click', () => aboutDialog.close());
    aboutDialog.addEventListener('click', event => {
      if (event.target === aboutDialog) aboutDialog.close();
    });
    closeEditorButton.addEventListener('click', closeEditorModal);
    editorForm.addEventListener('submit', submitEditorForm);
    if (editorDateInput) {
      editorDateInput.addEventListener('change', () => syncEndDateFromStartDate(false));
    }
    if (editorEndDateInput) {
      editorEndDateInput.addEventListener('change', updateEndDateSyncPreference);
    }
    [editorStartHourInput, editorStartMinuteInput, editorEndHourInput, editorEndMinuteInput].forEach(input => {
      if (!input) return;
      input.addEventListener('change', autoAdjustEndDateForEarlierEndTime);
    });
    if (multipleWeeklyEventsCheckbox) {
      multipleWeeklyEventsCheckbox.addEventListener('change', updateWeeklyEventsControls);
    }
    if (weeklyEventsCountSlider) {
      weeklyEventsCountSlider.addEventListener('input', updateWeeklyEventsControls);
    }
    if (venueSelect) {
      venueSelect.addEventListener('change', updateVenueFieldsState);
    }
    styleInputs.forEach(input => {
      input.addEventListener('change', handleStyleInputChange);
    });
    syncEndDateFromStartDate(true);
    resetWeeklyEventsControls();
    styleFilterButtons.forEach(button => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        if (filter === 'All') {
          selectedFilters.clear();
        } else if (selectedFilters.has(filter)) {
          selectedFilters.delete(filter);
        } else {
          selectedFilters.add(filter);
        }
        updateFilterButtonState();
        filterEvents();
      });
    });
    if (newEventsFilterButton) {
      newEventsFilterButton.addEventListener('click', () => {
        selectedNewOnly = !selectedNewOnly;
        updateFilterButtonState();
        filterEvents();
      });
    }
    clearFiltersButton.addEventListener('click', () => {
      selectedFilters.clear();
      selectedIconFilters.clear();
      selectedNewOnly = false;
      selectedLocation = 'Cork';
      currentLocationLabel.textContent = selectedLocation;
      locationFilterInputs.forEach(input => {
        input.checked = input.value === selectedLocation;
      });
      locationDropdown.open = false;
      updateFilterButtonState();
      filterEvents();
    });
    locationFilterInputs.forEach(input => {
      input.addEventListener('change', () => {
        if (!input.checked) return;
        selectedLocation = input.value;
        currentLocationLabel.textContent = selectedLocation;
        locationDropdown.open = false;
        filterEvents();
      });
    });
    eventPeriodInputs.forEach(input => {
      input.addEventListener('change', () => {
        if (!input.checked) return;
        const nextPeriod = input.value;
        closeEventPeriodMenu();
        if (nextPeriod === selectedEventPeriod) return;

        selectedEventPeriod = nextPeriod;
        eventPeriodLabel.textContent = selectedEventPeriod === 'past' ? 'Past events' : 'Upcoming events';
        calendarViewButton.disabled = selectedEventPeriod === 'past';
        if (selectedEventPeriod === 'past') {
          setEventView('list');
        }
        renderTables();
      });
    });
    iconFilterButtons.forEach(button => {
      button.addEventListener('click', () => {
        const filter = getIconName(button.dataset.iconFilter || '');
        if (selectedIconFilters.has(filter)) {
          selectedIconFilters.delete(filter);
        } else {
          selectedIconFilters.add(filter);
        }
        updateFilterButtonState();
        filterEvents();
      });
    });
    detailsModal.addEventListener('click', event => {
      if (event.target === detailsModal) closeEventDetails();
    });
    document.addEventListener('click', event => {
      if (!eventPeriodMenu.hidden
        && !eventPeriodToggleButton.contains(event.target)
        && !eventPeriodMenu.contains(event.target)) {
        closeEventPeriodMenu();
      }
      if (locationDropdown.open && !locationDropdown.contains(event.target)) {
        locationDropdown.open = false;
      }
      if (!eventActionsMenu || !eventActionsMenu.classList.contains('open')) return;
      if (!eventActionsMenu.contains(event.target)) {
        closeEventActionsMenu();
      }
    });
    editorModal.addEventListener('click', event => {
      if (event.target === editorModal) closeEditorModal();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        if (!eventPeriodMenu.hidden) {
          closeEventPeriodMenu();
          eventPeriodToggleButton.focus();
        }
        locationDropdown.open = false;
        closeEventDetails();
        closeEditorModal();
      }
    });

    renderTables();

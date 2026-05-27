import dayjs from 'dayjs';

export const formatDate = (date, fmt = 'MMM D, YYYY') => dayjs(date).format(fmt);
export const formatDateTime = (date) => dayjs(date).format('MMM D, YYYY h:mm A');

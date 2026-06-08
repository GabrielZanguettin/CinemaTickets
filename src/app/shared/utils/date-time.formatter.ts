export class DateTimeFormatter {
    private static readonly defaultLocale = 'pt-BR';
    private static readonly defaultTimeZone = 'UTC';

    public static formatDayMonthWithWeekday(value: string): string {
        const formattedDate = new Intl.DateTimeFormat(this.defaultLocale, {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
            timeZone: this.defaultTimeZone,
        }).format(new Date(value));

        return this.capitalizeFirstLetter(formattedDate);
    }

    public static formatTime(value: string): string {
        return new Intl.DateTimeFormat(this.defaultLocale, {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: this.defaultTimeZone,
        }).format(new Date(value));
    }

    public static getDateKey(value: string): string {
        return value.slice(0, 10);
    }

    private static capitalizeFirstLetter(value: string): string {
        if (value.length === 0) {
            return value;
        }

        return value.charAt(0).toUpperCase() + value.slice(1);
    }
}
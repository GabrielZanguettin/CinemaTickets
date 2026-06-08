export class CurrencyFormatter {
    private static readonly defaultLocale = 'pt-BR';
    private static readonly defaultCurrency = 'BRL';

    public static formatBRL(value: number): string {
        return new Intl.NumberFormat(this.defaultLocale, {
            style: 'currency',
            currency: this.defaultCurrency,
        }).format(value);
    }
}
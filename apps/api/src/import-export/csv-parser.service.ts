import { Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';

type ItemType = 'component' | 'consumable' | 'equipment' | 'location';

export interface ValidationError {
  row: number;
  field: string;
  message: string;
}

export interface ParseResult {
  valid: Record<string, string>[];
  errors: ValidationError[];
}

const REQUIRED_FIELDS: Record<ItemType, string[]> = {
  component: ['name'],
  consumable: ['name', 'unit'],
  equipment: ['name'],
  location: ['name', 'type'],
};

@Injectable()
export class CsvParserService {
  parse(csvString: string, type: ItemType): ParseResult {
    const records: Record<string, string>[] = parse(csvString, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const valid: Record<string, string>[] = [];
    const errors: ValidationError[] = [];
    const requiredFields = REQUIRED_FIELDS[type];

    records.forEach((record, index) => {
      const rowNumber = index + 2; // 1-based, +1 for header
      let rowValid = true;

      for (const field of requiredFields) {
        if (!record[field] || record[field].trim() === '') {
          errors.push({
            row: rowNumber,
            field,
            message: `Field '${field}' is required`,
          });
          rowValid = false;
        }
      }

      if (rowValid) {
        valid.push(record);
      }
    });

    return { valid, errors };
  }
}

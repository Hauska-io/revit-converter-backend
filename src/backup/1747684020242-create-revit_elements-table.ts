import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateRevitElementsTable1747684020242 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.hasTable('revit_elements');

    if (!tableExists) {
      await queryRunner.createTable(
        new Table({
          name: 'revit_elements',
          columns: [
            {
              name: 'id',
              type: 'uuid',
              isPrimary: true,
              default: 'uuid_generate_v4()',
            },
            {
              name: 'material_id',
              type: 'uuid',
              isNullable: false,
            },
            {
              name: 'element_id',
              type: 'uuid',
              isNullable: false,
            },
            {
              name: 'category',
              type: 'varchar',
              isNullable: false,
            },
            {
              name: 'metadata',
              type: 'jsonb',
              isNullable: true,
            },
            {
              name: 'created_at',
              type: 'timestamp',
              default: 'now()',
              isNullable: false,
            },
            {
              name: 'updated_at',
              type: 'timestamp',
              default: 'now()',
              isNullable: false,
            },
          ],
        }),
      );

      await queryRunner.createForeignKey(
        'revit_elements',
        new TableForeignKey({
          columnNames: ['material_id'],
          referencedTableName: 'materials',
          referencedColumnNames: ['id'],
          onDelete: 'CASCADE',
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.hasTable('revit_elements');

    if (tableExists) {
      await queryRunner.dropForeignKey('revit_elements', 'FK_material_id');
      await queryRunner.dropTable('revit_elements');
    }
  }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BackupMigration extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $connection = "mysql_dump_db";

    protected $fillable = ['name', 'updated_at'];


    /**
     * @param $table
     * @return void
     */
    public static function insertOrUpdate($table)
    {
        $backupMigration = self::firstOrNew(['name' => $table]);
        $backupMigration->name = $table;
        $backupMigration->updated_at = now();
        $backupMigration->save();
    }
}

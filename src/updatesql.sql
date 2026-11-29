
ALTER TABLE `processform261122`.`laborapayitem` 
CHANGE COLUMN `ApplicationQuantity` `ApplicationQuantity` DECIMAL(15,4) NOT NULL ;
ALTER TABLE `processform261122`.`laborapayitem` 
CHANGE COLUMN `ReviewQuantity` `ReviewQuantity` DECIMAL(15,4) NOT NULL ;
ALTER TABLE `processform261122`.`laborapayitem` 
ADD COLUMN `ProjectItemID` BIGINT NOT NULL DEFAULT 0 AFTER `PreviousQuantity`;
ALTER TABLE `processform261122`.`laborapayinfo` 
CHANGE COLUMN `Id` `ID` INT NOT NULL AUTO_INCREMENT ;
ALTER TABLE `processform261122`.`laborapayitem` 
CHANGE COLUMN `Id` `ID` INT NOT NULL AUTO_INCREMENT ;

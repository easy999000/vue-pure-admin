
ALTER TABLE `processform261122`.`laborapayitem` 
CHANGE COLUMN `ApplicationQuantity` `ApplicationQuantity` DECIMAL(15,4) NOT NULL ;
ALTER TABLE `processform261122`.`laborapayitem` 
CHANGE COLUMN `ReviewQuantity` `ReviewQuantity` DECIMAL(15,4) NOT NULL ;
ALTER TABLE `processform261122`.`laborapayitem` 
ADD COLUMN `ProjectItemID` BIGINT NOT NULL DEFAULT 0 AFTER `PreviousQuantity`;



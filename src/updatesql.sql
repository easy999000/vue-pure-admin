
ALTER TABLE `processform261122`.`approval_records` 
ADD COLUMN `ApprovalNotes` VARCHAR(300) NOT NULL DEFAULT '' AFTER `ApprovalStatus`;
ALTER TABLE `processform261122`.`creditpayinfo` 
ADD COLUMN `IsPaid` INT NOT NULL DEFAULT 0 COMMENT '是否付款0未付,1已付' AFTER `TotalAmount`;


